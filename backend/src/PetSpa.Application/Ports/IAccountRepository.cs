using PetSpa.Domain.Enums;
using PetSpa.Application.Common;
namespace PetSpa.Application.Ports;

// Hồ sơ của chính người gọi. StaffRole chỉ có khi Role = Staff; Phone chỉ có với khách hàng.
public sealed record MeProfile(
    Guid UserId, string UserName, UserRole Role, StaffRole? StaffRole,
    string? FullName, string? Phone, string? Email);

public sealed record CustomerSummary(
    Guid CustomerId, string FullName, string Phone, string? Email, bool IsBookingLocked, bool HasAccount = false);

public sealed record CustomerListFilter(
    string? Search,
    CustomerAccountStatus? AccountStatus,
    bool? BookingLocked,
    CustomerSort Sort,
    int Page,
    int PageSize);

public sealed record CustomerListItem(
    Guid CustomerId,
    string FullName,
    string Phone,
    string? Email,
    bool HasAccount,
    CustomerAccountStatus AccountStatus,
    bool IsBookingLocked,
    DateTimeOffset CreatedAt,
    int PetCount,
    int AppointmentCount,
    DateTimeOffset? LastAppointmentAt);

public sealed record CustomerCounts(int All, int Active, int Locked, int NoAccount, int BookingLocked);

public sealed record CustomerPageResult(
    IReadOnlyList<CustomerListItem> Items,
    int Page,
    int PageSize,
    int Total,
    CustomerCounts Counts);

public sealed record CustomerStats(
    int TotalAppointments,
    int Upcoming,
    int Completed,
    int Cancelled,
    int NoShowTotal,
    decimal TotalPaid);

public sealed record CustomerPetItem(
    Guid PetId,
    string Name,
    Species Species,
    string Breed,
    SizeGroup SizeGroup,
    decimal WeightKg,
    bool IsActive);

public sealed record CustomerAppointmentItem(
    Guid AppointmentId,
    AppointmentType Type,
    string PetName,
    AppointmentStatus Status,
    CancelReason? CancelReason,
    DateTimeOffset StartAt,
    DateTimeOffset EndAt);

public sealed record CustomerDetail(
    Guid CustomerId,
    string FullName,
    string Phone,
    string? Email,
    DateTimeOffset CreatedAt,
    bool HasAccount,
    CustomerAccountStatus AccountStatus,
    DateTimeOffset? AccountLockedAt,
    string? AccountLockReason,
    bool IsBookingLocked,
    DateTimeOffset? BookingLockedAt,
    int NoShowCountInWindow,
    int NoShowWindowDays,
    CustomerStats Stats,
    IReadOnlyList<CustomerPetItem> Pets,
    IReadOnlyList<CustomerAppointmentItem> RecentAppointments);

public sealed record CustomerAccountLockState(Guid CustomerId, Guid? UserId, bool IsActive)
{
    public bool HasAccount => UserId.HasValue;
}

public interface IAccountRepository
{
    // Tạo AppUser (Role = Customer) và Customer trong một giao dịch.
    // Trùng số điện thoại -> DUPLICATE_CONTACT; mật khẩu không đạt -> VALIDATION_ERROR.
    Task<Guid> CreateCustomerAccountAsync(
        string phone, string fullName, string? email, string password, CancellationToken ct = default);
        Task<MeProfile?> GetMeAsync(Guid userId, CancellationToken ct = default);

    // Cập nhật Customer; nếu đổi số thì cập nhật cả AppUser.UserName trong cùng giao dịch (X-02).
    // phone = null: giữ nguyên số. email = null: xóa email.
    Task UpdateCustomerProfileAsync(
        Guid userId, string fullName, string? phone, string? email, CancellationToken ct = default);

    Task UpdateStaffFullNameAsync(Guid userId, string fullName, CancellationToken ct = default);

    // Cập nhật email cho tài khoản quản lý trên AppUser.Email; email = null: xóa email (MW-11).
    Task UpdateManagerEmailAsync(Guid userId, string? email, CancellationToken ct = default);
        // Customer.UserId = NULL, không tạo AppUser. Trùng số điện thoại -> DUPLICATE_CONTACT.
    Task<Guid> CreateWalkInAsync(string fullName, string phone, CancellationToken ct = default);

    // phone = null: lấy tất cả. Tìm theo số điện thoại chứa chuỗi tìm.
    // lockedOnly = true: chỉ khách đang bị khóa quyền tự đặt lịch (quản lý xem để gỡ khóa, FR-BOOK-07).
    Task<PagedResult<CustomerSummary>> SearchCustomersAsync(
        string? phone, bool lockedOnly, int page, int pageSize, CancellationToken ct = default);

    // Trạng thái khóa tự đặt lịch của khách (Customer.IsBookingLocked); null nếu không có khách hàng.
    Task<bool?> GetBookingLockStateAsync(Guid customerId, CancellationToken ct = default);

    // Đặt Customer.IsBookingLocked = false (FR-BOOK-07).
    Task UnlockBookingAsync(Guid customerId, CancellationToken ct = default);

    Task<PagedResult<CustomerListItem>> ListCustomersForManagerAsync(
        CustomerListFilter filter, CancellationToken ct = default);

    Task<CustomerCounts> GetCustomerCountsAsync(CancellationToken ct = default);

    Task<CustomerDetail?> GetCustomerDetailAsync(Guid customerId, CancellationToken ct = default);

    Task<CustomerAccountLockState?> GetAccountLockStateAsync(Guid customerId, CancellationToken ct = default);

    Task<int> LockAccountAsync(Guid customerId, string reason, DateTimeOffset now, CancellationToken ct = default);

    Task UnlockAccountAsync(Guid customerId, CancellationToken ct = default);

    // Kích hoạt tài khoản đăng nhập cho khách vãng lai (Customer.UserId = NULL) trong một giao dịch.
    // Giữ nguyên CustomerId, thú cưng và lịch sử hẹn.
    // Không tìm thấy -> NOT_FOUND; đã có tài khoản -> CUSTOMER_ALREADY_HAS_ACCOUNT; mật khẩu yếu -> VALIDATION_ERROR.
    Task<Guid> ActivateWalkInAccountAsync(
        Guid customerId, string password, string? email, CancellationToken ct = default);
}