using System.Data;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;
using PetSpa.Application.Ports;
using PetSpa.Domain.Entities;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;
using PetSpa.Infrastructure.Identity;
using PetSpa.Application.Common;

namespace PetSpa.Infrastructure.Persistence.Repositories;

// Adapter của IAccountRepository. Thao tác chạm cả AppUser và Customer chạy trong một giao dịch (X-02).
// Email lưu ở Customer.Email cho khách hàng và AppUser.Email cho quản lý (MW-11).
public sealed class AccountRepository(
    UserManager<AppUser> userManager,
    AppDbContext db,
    IIdentityTokenService identity) : IAccountRepository
{
    public async Task<Guid> CreateCustomerAccountAsync(
        string phone, string fullName, string? email, string password, CancellationToken ct = default)
    {
        var existingCustomer = await db.Set<Customer>().AsNoTracking()
            .Where(c => c.Phone == phone)
            .Select(c => new { c.UserId })
            .FirstOrDefaultAsync(ct);

        if (existingCustomer is not null)
        {
            if (existingCustomer.UserId is null)
                throw new BusinessException(
                    ErrorCodes.DuplicateContact,
                    "Số điện thoại này đã có hồ sơ khách vãng lai tại cửa hàng. Vui lòng liên hệ lễ tân để kích hoạt tài khoản.");

            throw new BusinessException(ErrorCodes.DuplicateContact);
        }

        var user = new AppUser { Id = Guid.NewGuid(), UserName = phone, Role = UserRole.Customer };

        try
        {
            await using var transaction = await db.Database.BeginTransactionAsync(ct);

            var result = await userManager.CreateAsync(user, password);
            if (!result.Succeeded) throw ToBusinessException(result);

            db.Set<Customer>().Add(new Customer
            {
                CustomerId = Guid.NewGuid(),
                UserId = user.Id,
                FullName = fullName,
                Phone = phone,
                Email = email,
            });
            await db.SaveChangesAsync(ct);

            await transaction.CommitAsync(ct);
            return user.Id;
        }
        // Hai request cùng đăng ký một số: ràng buộc UNIQUE của CSDL là chốt cuối.
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            throw new BusinessException(ErrorCodes.DuplicateContact);
        }
    }
        public async Task<MeProfile?> GetMeAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (user is null) return null;

        switch (user.Role)
        {
            case UserRole.Customer:
                var customer = await db.Set<Customer>().AsNoTracking()
                    .FirstOrDefaultAsync(c => c.UserId == userId, ct);
                return new MeProfile(user.Id, user.UserName!, user.Role, null,
                    customer?.FullName, customer?.Phone, customer?.Email);

            case UserRole.Staff:
                var staff = await db.Set<Staff>().AsNoTracking()
                    .FirstOrDefaultAsync(s => s.UserId == userId, ct);
                return new MeProfile(user.Id, user.UserName!, user.Role, staff?.StaffRole,
                    staff?.FullName, null, null);

            default:
                return new MeProfile(user.Id, user.UserName!, user.Role, null, null, null, user.Email);
        }
    }

    public async Task UpdateCustomerProfileAsync(
        Guid userId, string fullName, string? phone, string? email, CancellationToken ct = default)
    {
        var customer = await db.Set<Customer>().FirstOrDefaultAsync(c => c.UserId == userId, ct)
            ?? throw new BusinessException(ErrorCodes.Forbidden);

        try
        {
            await using var transaction = await db.Database.BeginTransactionAsync(ct);

            if (phone is not null && phone != customer.Phone)
            {
                if (await db.Set<Customer>().AnyAsync(c => c.Phone == phone, ct))
                    throw new BusinessException(ErrorCodes.DuplicateContact);

                var user = await userManager.FindByIdAsync(userId.ToString())
                    ?? throw new BusinessException(ErrorCodes.Unauthenticated);
                var result = await userManager.SetUserNameAsync(user, phone);
                if (!result.Succeeded) throw ToBusinessException(result);

                customer.Phone = phone;
            }

            customer.FullName = fullName;
            customer.Email = email;
            await db.SaveChangesAsync(ct);

            await transaction.CommitAsync(ct);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            throw new BusinessException(ErrorCodes.DuplicateContact);
        }
    }

    public async Task UpdateStaffFullNameAsync(Guid userId, string fullName, CancellationToken ct = default)
    {
        var staff = await db.Set<Staff>().FirstOrDefaultAsync(s => s.UserId == userId, ct)
            ?? throw new BusinessException(ErrorCodes.Forbidden);

        staff.FullName = fullName;
        await db.SaveChangesAsync(ct);
    }

    public async Task UpdateManagerEmailAsync(Guid userId, string? email, CancellationToken ct = default)
    {
        var user = await userManager.FindByIdAsync(userId.ToString())
            ?? throw new BusinessException(ErrorCodes.Unauthenticated);

        var result = await userManager.SetEmailAsync(user, email);
        if (!result.Succeeded) throw ToBusinessException(result);
    }
        public async Task<Guid> CreateWalkInAsync(string fullName, string phone, CancellationToken ct = default)
    {
        const string duplicateDetail = "Thông tin liên hệ đã có, vui lòng chọn khách hàng hiện có.";

        if (await db.Set<Customer>().AnyAsync(c => c.Phone == phone, ct))
            throw new BusinessException(ErrorCodes.DuplicateContact, duplicateDetail);

        var customer = new Customer
        {
            CustomerId = Guid.NewGuid(),
            UserId = null,
            FullName = fullName,
            Phone = phone,
        };
        db.Set<Customer>().Add(customer);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            throw new BusinessException(ErrorCodes.DuplicateContact, duplicateDetail);
        }

        return customer.CustomerId;
    }

    public async Task<PagedResult<CustomerSummary>> SearchCustomersAsync(
        string? phone, bool lockedOnly, int page, int pageSize, CancellationToken ct = default)
    {
        var query = db.Set<Customer>().AsNoTracking();
        if (phone is not null) query = query.Where(c => c.Phone.Contains(phone));
        if (lockedOnly) query = query.Where(c => c.IsBookingLocked);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(c => c.FullName).ThenBy(c => c.CustomerId)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(c => new CustomerSummary(c.CustomerId, c.FullName, c.Phone, c.Email, c.IsBookingLocked, c.UserId != null))
            .ToListAsync(ct);

        return new PagedResult<CustomerSummary>(items, page, pageSize, total);
    }
    public async Task<bool?> GetBookingLockStateAsync(Guid customerId, CancellationToken ct = default)
    {
        var row = await db.Set<Customer>().AsNoTracking()
            .Where(c => c.CustomerId == customerId)
            .Select(c => new { c.IsBookingLocked })
            .FirstOrDefaultAsync(ct);

        return row?.IsBookingLocked;
    }

    public Task UnlockBookingAsync(Guid customerId, CancellationToken ct = default) =>
        db.Set<Customer>()
            .Where(c => c.CustomerId == customerId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(c => c.IsBookingLocked, false)
                .SetProperty(c => c.BookingLockedAt, (DateTimeOffset?)null), ct);

    public Task<CustomerAccountLockState?> GetAccountLockStateAsync(Guid customerId, CancellationToken ct = default) =>
        (from c in db.Set<Customer>().AsNoTracking()
         join u in db.Users.AsNoTracking() on c.UserId equals u.Id into users
         from u in users.DefaultIfEmpty()
         where c.CustomerId == customerId
         select new CustomerAccountLockState(
             c.CustomerId,
             c.UserId,
             u != null && u.IsActive))
        .FirstOrDefaultAsync(ct);

    public async Task<int> LockAccountAsync(
        Guid customerId, string reason, DateTimeOffset now, CancellationToken ct = default)
    {
        Guid userId;
        int upcomingCount;

        await using (var transaction = await db.Database.BeginTransactionAsync(ct))
        {
            var state = await LockAndGetAccountStateAsync(customerId, ct);
            if (state.IsActive != true)
                throw new BusinessException(ErrorCodes.AccountAlreadyLocked);

            userId = state.UserId!.Value;

            var updatedUsers = await db.Users
                .Where(u => u.Id == userId && u.IsActive)
                .ExecuteUpdateAsync(s => s.SetProperty(u => u.IsActive, false), ct);
            if (updatedUsers == 0)
                throw new BusinessException(ErrorCodes.AccountAlreadyLocked);

            await db.Set<Customer>()
                .Where(c => c.CustomerId == customerId)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(c => c.AccountLockedAt, (DateTimeOffset?)now)
                    .SetProperty(c => c.AccountLockReason, (string?)reason), ct);

            upcomingCount = await BuildUpcomingAppointmentsQuery(db, customerId).CountAsync(ct);
            await transaction.CommitAsync(ct);
        }

        await identity.RevokeAllAsync(userId, ct);
        return upcomingCount;
    }

    public async Task UnlockAccountAsync(Guid customerId, CancellationToken ct = default)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        var state = await LockAndGetAccountStateAsync(customerId, ct);
        if (state.IsActive)
            throw new BusinessException(ErrorCodes.AccountNotLocked);

        var userId = state.UserId!.Value;

        var updatedUsers = await db.Users
            .Where(u => u.Id == userId && !u.IsActive)
            .ExecuteUpdateAsync(s => s.SetProperty(u => u.IsActive, true), ct);
        if (updatedUsers == 0)
            throw new BusinessException(ErrorCodes.AccountNotLocked);

        await db.Set<Customer>()
            .Where(c => c.CustomerId == customerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(c => c.AccountLockedAt, (DateTimeOffset?)null)
                .SetProperty(c => c.AccountLockReason, (string?)null), ct);

        await transaction.CommitAsync(ct);
    }

    public async Task<Guid> ActivateWalkInAccountAsync(
        Guid customerId, string password, string? email, CancellationToken ct = default)
    {
        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
            await connection.OpenAsync(ct);

        await using (var command = connection.CreateCommand())
        {
            command.Transaction = db.Database.CurrentTransaction?.GetDbTransaction();
            command.CommandText = "SELECT 1 FROM \"Customer\" WHERE \"CustomerId\" = @id FOR UPDATE";

            var parameter = command.CreateParameter();
            parameter.ParameterName = "@id";
            parameter.Value = customerId;
            command.Parameters.Add(parameter);

            if (await command.ExecuteScalarAsync(ct) is null)
                throw new BusinessException(ErrorCodes.NotFound);
        }

        var customer = await db.Set<Customer>().FirstOrDefaultAsync(c => c.CustomerId == customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (customer.UserId is not null)
            throw new BusinessException(ErrorCodes.CustomerAlreadyHasAccount);

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            UserName = customer.Phone,
            Role = UserRole.Customer,
            IsActive = true
        };

        IdentityResult result;
        try
        {
            result = await userManager.CreateAsync(user, password);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            throw new BusinessException(ErrorCodes.DuplicateContact);
        }

        if (!result.Succeeded) throw ToBusinessException(result);

        customer.UserId = user.Id;
        if (email is not null)
            customer.Email = email;

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (IsUniqueViolation(ex))
        {
            throw new BusinessException(ErrorCodes.CustomerAlreadyHasAccount);
        }

        await transaction.CommitAsync(ct);
        return user.Id;
    }

    private async Task<CustomerAccountLockState> LockAndGetAccountStateAsync(Guid customerId, CancellationToken ct)
    {
        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
            await connection.OpenAsync(ct);

        await using var command = connection.CreateCommand();
        command.Transaction = db.Database.CurrentTransaction?.GetDbTransaction();
        command.CommandText = "SELECT 1 FROM \"Customer\" WHERE \"CustomerId\" = @id FOR UPDATE";

        var parameter = command.CreateParameter();
        parameter.ParameterName = "@id";
        parameter.Value = customerId;
        command.Parameters.Add(parameter);

        if (await command.ExecuteScalarAsync(ct) is null)
            throw new BusinessException(ErrorCodes.NotFound);

        var state = await GetAccountLockStateAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (!state.HasAccount)
            throw new BusinessException(ErrorCodes.CustomerNoAccount);

        return state;
    }

    internal static IQueryable<Appointment> BuildUpcomingAppointmentsQuery(AppDbContext db, Guid customerId) =>
        db.Set<Appointment>().AsNoTracking()
            .Where(a => a.CustomerId == customerId
                && (a.Status == AppointmentStatus.Pending
                    || a.Status == AppointmentStatus.Confirmed
                    || a.Status == AppointmentStatus.Received
                    || a.Status == AppointmentStatus.InProgress
                    || a.Status == AppointmentStatus.InStay));

    public async Task<PagedResult<CustomerListItem>> ListCustomersForManagerAsync(
        CustomerListFilter filter, CancellationToken ct = default)
    {
        var query = BuildManagerCustomerQuery(db, filter);
        var total = await query.CountAsync(ct);
        var rows = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync(ct);

        var items = rows.Select(x => new CustomerListItem(
            x.Customer.CustomerId,
            x.Customer.FullName,
            x.Customer.Phone,
            x.Customer.Email,
            x.Customer.UserId != null,
            x.Customer.UserId == null
                ? CustomerAccountStatus.NoAccount
                : x.IsActive == true ? CustomerAccountStatus.Active : CustomerAccountStatus.Locked,
            x.Customer.IsBookingLocked,
            x.Customer.CreatedAt,
            x.PetCount,
            x.AppointmentCount,
            x.LastAppointmentAt)).ToList();

        return new PagedResult<CustomerListItem>(items, filter.Page, filter.PageSize, total);
    }

    public async Task<CustomerCounts> GetCustomerCountsAsync(CancellationToken ct = default)
    {
        var rows = await (
            from c in db.Set<Customer>().AsNoTracking()
            join u in db.Users.AsNoTracking() on c.UserId equals u.Id into users
            from u in users.DefaultIfEmpty()
            group new { c, u } by new
            {
                HasAccount = c.UserId != null,
                IsActive = u != null ? (bool?)u.IsActive : null,
                c.IsBookingLocked
            } into g
            select new
            {
                g.Key.HasAccount,
                g.Key.IsActive,
                g.Key.IsBookingLocked,
                Count = g.Count()
            })
            .ToListAsync(ct);

        var all = 0;
        var active = 0;
        var locked = 0;
        var noAccount = 0;
        var bookingLocked = 0;

        foreach (var row in rows)
        {
            all += row.Count;
            if (!row.HasAccount) noAccount += row.Count;
            else if (row.IsActive == true) active += row.Count;
            else locked += row.Count;

            if (row.IsBookingLocked) bookingLocked += row.Count;
        }

        return new CustomerCounts(all, active, locked, noAccount, bookingLocked);
    }

    public async Task<CustomerDetail?> GetCustomerDetailAsync(Guid customerId, CancellationToken ct = default)
    {
        var customerRow = await (
            from c in db.Set<Customer>().AsNoTracking()
            join u in db.Users.AsNoTracking() on c.UserId equals u.Id into users
            from u in users.DefaultIfEmpty()
            where c.CustomerId == customerId
            select new
            {
                c.CustomerId,
                c.FullName,
                c.Phone,
                c.Email,
                c.CreatedAt,
                HasAccount = c.UserId != null,
                IsActive = u != null ? (bool?)u.IsActive : null,
                c.AccountLockedAt,
                c.AccountLockReason,
                c.IsBookingLocked,
                c.BookingLockedAt
            })
            .FirstOrDefaultAsync(ct);

        if (customerRow is null) return null;

        var apptStats = await BuildCustomerStatsQuery(db, customerId).FirstOrDefaultAsync(ct);

        var totalPaid = await BuildCustomerTotalPaidQuery(db, customerId).SumAsync(ct) ?? 0m;

        var pets = await BuildCustomerPetsQuery(db, customerId).ToListAsync(ct);

        var recentAppointments = await BuildRecentAppointmentsQuery(db, customerId)
            .Take(10)
            .ToListAsync(ct);

        var accountStatus = !customerRow.HasAccount
            ? CustomerAccountStatus.NoAccount
            : customerRow.IsActive == true ? CustomerAccountStatus.Active : CustomerAccountStatus.Locked;

        var stats = apptStats is null
            ? new CustomerStats(0, 0, 0, 0, 0, totalPaid)
            : new CustomerStats(
                apptStats.TotalAppointments,
                apptStats.Upcoming,
                apptStats.Completed,
                apptStats.Cancelled,
                apptStats.NoShowTotal,
                totalPaid);

        return new CustomerDetail(
            customerRow.CustomerId,
            customerRow.FullName,
            customerRow.Phone,
            customerRow.Email,
            customerRow.CreatedAt,
            customerRow.HasAccount,
            accountStatus,
            customerRow.AccountLockedAt,
            customerRow.AccountLockReason,
            customerRow.IsBookingLocked,
            customerRow.BookingLockedAt,
            0,
            0,
            stats,
            pets,
            recentAppointments);
    }

    internal sealed class CustomerAppointmentStatsRow
    {
        public int TotalAppointments { get; init; }
        public int Upcoming { get; init; }
        public int Completed { get; init; }
        public int Cancelled { get; init; }
        public int NoShowTotal { get; init; }
    }

    internal static IQueryable<CustomerAppointmentStatsRow> BuildCustomerStatsQuery(
        AppDbContext db, Guid customerId) =>
        db.Set<Appointment>().AsNoTracking()
            .Where(a => a.CustomerId == customerId)
            .GroupBy(_ => 1)
            .Select(g => new CustomerAppointmentStatsRow
            {
                TotalAppointments = g.Count(),
                Upcoming = g.Count(a => a.Status == AppointmentStatus.Pending
                    || a.Status == AppointmentStatus.Confirmed
                    || a.Status == AppointmentStatus.Received
                    || a.Status == AppointmentStatus.InProgress
                    || a.Status == AppointmentStatus.InStay),
                Completed = g.Count(a => a.Status == AppointmentStatus.Completed),
                Cancelled = g.Count(a => a.Status == AppointmentStatus.Cancelled),
                NoShowTotal = g.Count(a => a.CancelReason == CancelReason.NoShow)
            });

    internal static IQueryable<decimal?> BuildCustomerTotalPaidQuery(
        AppDbContext db, Guid customerId) =>
        from p in db.Set<Payment>().AsNoTracking()
        join a in db.Set<Appointment>().AsNoTracking() on p.AppointmentId equals a.AppointmentId
        where a.CustomerId == customerId && p.Status == PaymentStatus.Paid
        select (decimal?)p.Amount;

    internal static IQueryable<CustomerPetItem> BuildCustomerPetsQuery(
        AppDbContext db, Guid customerId) =>
        db.Set<Pet>().AsNoTracking()
            .Where(p => p.CustomerId == customerId)
            .OrderByDescending(p => p.IsActive)
            .ThenBy(p => p.Name)
            .ThenBy(p => p.PetId)
            .Select(p => new CustomerPetItem(
                p.PetId,
                p.Name,
                p.Species,
                p.Breed,
                p.SizeGroup,
                p.WeightKg,
                p.IsActive));

    internal static IQueryable<CustomerAppointmentItem> BuildRecentAppointmentsQuery(
        AppDbContext db, Guid customerId) =>
        from a in db.Set<Appointment>().AsNoTracking()
        join p in db.Set<Pet>().AsNoTracking() on a.PetId equals p.PetId
        where a.CustomerId == customerId
        let startAt = a is SpaAppointment
            ? ((SpaAppointment)a).SlotStart
            : ((HotelAppointment)a).PlannedCheckIn
        let endAt = a is SpaAppointment
            ? ((SpaAppointment)a).SlotEnd
            : ((HotelAppointment)a).PlannedCheckOut
        orderby startAt descending, a.AppointmentId
        select new CustomerAppointmentItem(
            a.AppointmentId,
            a is SpaAppointment ? AppointmentType.Spa : AppointmentType.Hotel,
            p.Name,
            a.Status,
            a.CancelReason,
            startAt,
            endAt);

    internal sealed class ManagerCustomerRow
    {
        public required Customer Customer { get; init; }
        public bool? IsActive { get; init; }
        public int PetCount { get; init; }
        public int AppointmentCount { get; init; }
        public DateTimeOffset? LastAppointmentAt { get; init; }
    }

    internal static IQueryable<ManagerCustomerRow> BuildManagerCustomerQuery(
        AppDbContext db, CustomerListFilter filter)
    {
        var query = db.Set<Customer>().AsNoTracking()
            .Select(c => new ManagerCustomerRow
            {
                Customer = c,
                IsActive = c.UserId == null
                    ? (bool?)null
                    : db.Users.Where(u => u.Id == c.UserId).Select(u => (bool?)u.IsActive).FirstOrDefault(),
                PetCount = db.Set<Pet>().Count(p => p.CustomerId == c.CustomerId && p.IsActive),
                AppointmentCount = db.Set<Appointment>().Count(a => a.CustomerId == c.CustomerId),
                LastAppointmentAt = db.Set<Appointment>()
                    .Where(a => a.CustomerId == c.CustomerId)
                    .Max(a => a is SpaAppointment
                        ? (DateTimeOffset?)((SpaAppointment)a).SlotStart
                        : ((HotelAppointment)a).PlannedCheckIn)
            });

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var trimmed = filter.Search.Trim();
            var likePattern = $"%{EscapeLikePattern(trimmed)}%";
            var phoneTerm = PhoneNumber.Normalize(trimmed);
            query = query.Where(x =>
                EF.Functions.ILike(EF.Functions.Unaccent(x.Customer.FullName), EF.Functions.Unaccent(likePattern), "\\")
                || (phoneTerm.Length > 0 && x.Customer.Phone.Contains(phoneTerm))
                || (x.Customer.Email != null && EF.Functions.ILike(x.Customer.Email, likePattern, "\\")));
        }

        if (filter.AccountStatus is { } status)
        {
            query = status switch
            {
                CustomerAccountStatus.Active => query.Where(x => x.Customer.UserId != null && x.IsActive == true),
                CustomerAccountStatus.Locked => query.Where(x => x.Customer.UserId != null && x.IsActive == false),
                CustomerAccountStatus.NoAccount => query.Where(x => x.Customer.UserId == null),
                _ => query
            };
        }

        if (filter.BookingLocked is { } bookingLocked)
            query = query.Where(x => x.Customer.IsBookingLocked == bookingLocked);

        return filter.Sort switch
        {
            CustomerSort.NameAsc => query
                .OrderBy(x => x.Customer.FullName)
                .ThenBy(x => x.Customer.CustomerId),
            CustomerSort.LastAppointmentDesc => query
                .OrderBy(x => x.LastAppointmentAt == null)
                .ThenByDescending(x => x.LastAppointmentAt)
                .ThenBy(x => x.Customer.CustomerId),
            _ => query
                .OrderByDescending(x => x.Customer.CreatedAt)
                .ThenBy(x => x.Customer.CustomerId),
        };
    }

    private static string EscapeLikePattern(string value) =>
        value.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");

    private static BusinessException ToBusinessException(IdentityResult result)
    {
        if (result.Errors.Any(e => e.Code == "DuplicateUserName"))
            return new BusinessException(ErrorCodes.DuplicateContact);

        if (result.Errors.Any(e => e.Code.StartsWith("Password", StringComparison.Ordinal)))
            return new BusinessException(ErrorCodes.ValidationError,
                "Mật khẩu chưa đạt yêu cầu: tối thiểu 6 ký tự, gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.");

        return new BusinessException(ErrorCodes.ValidationError);
    }

    private static bool IsUniqueViolation(DbUpdateException ex) =>
        ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation };
}