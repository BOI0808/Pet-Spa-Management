using Microsoft.Extensions.Logging;
using PetSpa.Application.Common;
using PetSpa.Application.Ports;
using PetSpa.Application.Security;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;

namespace PetSpa.Application.Services.Auth;

// Nhóm Auth (Backend-Conventions 3.2): đăng ký, thông tin cá nhân, khách vãng lai.
public sealed class AccountService(
    IAccountRepository accounts,
    IAutoCancelRepository autoCancel,
    ILogger<AccountService> logger)
{
    // FR-ACC-01: Role luôn là Customer do adapter đặt, không nhận từ client.
    public Task<Guid> RegisterAsync(
        string userName, string fullName, string password, string? email, CancellationToken ct = default) =>
        accounts.CreateCustomerAccountAsync(
            PhoneNumber.Normalize(userName), fullName.Trim(), NormalizeEmail(email), password, ct);
        // FR-ACC-03: tài khoản lấy từ token, không nhận id từ client (BR-16).
    public async Task<MeProfile> GetMeAsync(CurrentUser user, CancellationToken ct = default) =>
        await accounts.GetMeAsync(user.UserId, ct) ?? throw new BusinessException(ErrorCodes.Unauthenticated);

    public async Task UpdateMeAsync(
        CurrentUser user, string? fullName, string? phone, string? email, CancellationToken ct = default)
    {
        switch (user.Role)
        {
            case UserRole.Customer:
                await accounts.UpdateCustomerProfileAsync(
                    user.UserId,
                    RequireFullName(fullName),
                    phone is null ? null : PhoneNumber.Normalize(phone),
                    NormalizeEmail(email),
                    ct);
                break;
            case UserRole.Staff:
                // phone và email chỉ áp dụng cho khách hàng (API-Notes mục 8 #10).
                await accounts.UpdateStaffFullNameAsync(user.UserId, RequireFullName(fullName), ct);
                break;
            case UserRole.Manager:
                // Quản lý không có họ tên và số điện thoại riêng; chỉ cập nhật email (MW-11).
                await accounts.UpdateManagerEmailAsync(user.UserId, NormalizeEmail(email), ct);
                break;
        }
    }

    // fullName bắt buộc với khách hàng và nhân viên; quản lý bỏ qua (API-Notes mục 8 #10).
    private static string RequireFullName(string? fullName) =>
        string.IsNullOrWhiteSpace(fullName)
            ? throw new BusinessException(ErrorCodes.ValidationError, "Vui lòng nhập họ tên.")
            : fullName.Trim();
    
        // FR-ACC-04 (BR-01): khách vãng lai không có tài khoản đăng nhập.
    public Task<Guid> CreateWalkInAsync(string fullName, string phone, CancellationToken ct = default) =>
        accounts.CreateWalkInAsync(fullName.Trim(), PhoneNumber.Normalize(phone), ct);

    public Task<PagedResult<CustomerSummary>> SearchCustomersAsync(
        CurrentUser user, string? search, int page, int pageSize, CancellationToken ct = default)
    {
        var term = PhoneNumber.Normalize(search);

        // Lễ tân tìm trong mọi khách hàng (FR-ACC-04); quản lý chỉ xem khách đang bị khóa để gỡ khóa (FR-BOOK-07).
        var lockedOnly = user.Role == UserRole.Manager;

        return accounts.SearchCustomersAsync(term.Length == 0 ? null : term, lockedOnly, page, pageSize, ct);
    }

    public async Task<CustomerPageResult> ListCustomersForManagerAsync(
        CustomerListFilter filter, CancellationToken ct = default)
    {
        var page = Math.Max(1, filter.Page);
        var pageSize = Math.Clamp(filter.PageSize, 1, 100);
        var normalizedFilter = filter with
        {
            Search = string.IsNullOrWhiteSpace(filter.Search) ? null : filter.Search.Trim(),
            Page = page,
            PageSize = pageSize
        };

        var result = await accounts.ListCustomersForManagerAsync(normalizedFilter, ct);
        var counts = await accounts.GetCustomerCountsAsync(ct);

        return new CustomerPageResult(result.Items, result.Page, result.PageSize, result.Total, counts);
    }

    public async Task<CustomerDetail> GetCustomerDetailAsync(Guid customerId, CancellationToken ct = default)
    {
        var detail = await accounts.GetCustomerDetailAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        var rule = await autoCancel.GetNoShowLockRuleAsync(ct);
        var since = DateTimeOffset.UtcNow.AddDays(-rule.WindowDays);
        var noShowCountInWindow = await autoCancel.CountNoShowsSinceAsync(customerId, since, ct);

        return detail with
        {
            NoShowCountInWindow = noShowCountInWindow,
            NoShowWindowDays = rule.WindowDays
        };
    }

    // FR-BOOK-07 (BR-15): quản lý gỡ khóa quyền tự đặt lịch trực tuyến cho khách đang bị khóa.
    public async Task UnlockBookingAsync(Guid customerId, CancellationToken ct = default)
    {
        var isLocked = await accounts.GetBookingLockStateAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (!isLocked)
            throw new BusinessException(ErrorCodes.CustomerNotLocked);

        await accounts.UnlockBookingAsync(customerId, ct);
    }

    public async Task<int> LockAccountAsync(
        Guid customerId, string? reason, Guid managerUserId, CancellationToken ct = default)
    {
        var trimmedReason = ValidateLockReason(reason);

        var state = await accounts.GetAccountLockStateAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (!state.HasAccount)
            throw new BusinessException(ErrorCodes.CustomerNoAccount);
        if (!state.IsActive)
            throw new BusinessException(ErrorCodes.AccountAlreadyLocked);

        var upcomingCount = await accounts.LockAccountAsync(customerId, trimmedReason, DateTimeOffset.UtcNow, ct);
        logger.LogInformation("CustomerAccountLocked {CustomerId} by {ManagerUserId}", customerId, managerUserId);
        return upcomingCount;
    }

    public async Task UnlockAccountAsync(
        Guid customerId, Guid managerUserId, CancellationToken ct = default)
    {
        var state = await accounts.GetAccountLockStateAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (!state.HasAccount)
            throw new BusinessException(ErrorCodes.CustomerNoAccount);
        if (state.IsActive)
            throw new BusinessException(ErrorCodes.AccountNotLocked);

        await accounts.UnlockAccountAsync(customerId, ct);
        logger.LogInformation("CustomerAccountUnlocked {CustomerId} by {ManagerUserId}", customerId, managerUserId);
    }

    // Lễ tân hoặc quản lý kích hoạt tài khoản đăng nhập cho hồ sơ khách vãng lai (UserId = null),
    // giữ nguyên CustomerId, thú cưng và toàn bộ lịch sử hẹn.
    public async Task<Guid> ActivateWalkInAccountAsync(
        Guid customerId, string password, string? email, Guid actorUserId, CancellationToken ct = default)
    {
        var state = await accounts.GetAccountLockStateAsync(customerId, ct)
            ?? throw new BusinessException(ErrorCodes.NotFound);

        if (state.HasAccount)
            throw new BusinessException(ErrorCodes.CustomerAlreadyHasAccount);

        var userId = await accounts.ActivateWalkInAccountAsync(
            customerId, password, NormalizeEmail(email), ct);
        logger.LogInformation(
            "WalkInAccountActivated {CustomerId} {UserId} by {ActorUserId}",
            customerId, userId, actorUserId);
        return userId;
    }

    private static string ValidateLockReason(string? reason)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw new BusinessException(ErrorCodes.ValidationError, "Vui lòng nhập lý do khóa tài khoản.");

        var trimmed = reason.Trim();
        if (trimmed.Length is < 5 or > 500)
            throw new BusinessException(ErrorCodes.ValidationError, "Lý do khóa tài khoản phải từ 5 đến 500 ký tự.");

        return trimmed;
    }
    
    private static string? NormalizeEmail(string? email) =>
        string.IsNullOrWhiteSpace(email) ? null : email.Trim();
}