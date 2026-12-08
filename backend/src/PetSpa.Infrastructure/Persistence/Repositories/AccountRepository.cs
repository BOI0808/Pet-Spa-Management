using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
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
public sealed class AccountRepository(UserManager<AppUser> userManager, AppDbContext db) : IAccountRepository
{
    public async Task<Guid> CreateCustomerAccountAsync(
        string phone, string fullName, string? email, string password, CancellationToken ct = default)
    {
        if (await db.Set<Customer>().AnyAsync(c => c.Phone == phone, ct))
            throw new BusinessException(ErrorCodes.DuplicateContact);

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
            .Select(c => new CustomerSummary(c.CustomerId, c.FullName, c.Phone, c.Email, c.IsBookingLocked))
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