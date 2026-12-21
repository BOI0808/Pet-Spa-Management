using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PetSpa.Api.Dtos;
using PetSpa.Api.Security;
using PetSpa.Application.Services.Auth;

namespace PetSpa.Api.Controllers;

[ApiController]
[Route("api/v1/customers")]
public sealed class CustomersController(AccountService accountService) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AuthorizationPolicies.ReceptionistOrManager)]
    [EndpointSummary("Danh sách và tìm kiếm khách hàng")]
    [EndpointDescription("Lễ tân tìm khách theo số điện thoại. Quản lý xem toàn bộ khách hàng (FR-ACC-05), hỗ trợ tìm theo tên/SĐT/email (không dấu), lọc theo accountStatus, bookingLocked, sắp xếp theo sort và trả về số lượng counts theo nhóm. Mặc định page = 1, pageSize = 20 (tối đa 100).")]
    public async Task<IActionResult> Search([FromQuery] ListCustomersQuery query, CancellationToken ct)
    {
        var currentUser = User.ToCurrentUser();
        if (currentUser.Role == PetSpa.Domain.Enums.UserRole.Manager)
        {
            var managerResult = await accountService.ListCustomersForManagerAsync(
                new PetSpa.Application.Ports.CustomerListFilter(
                    query.Search,
                    query.AccountStatus,
                    query.BookingLocked,
                    query.Sort ?? PetSpa.Domain.Enums.CustomerSort.CreatedAtDesc,
                    query.Page,
                    query.PageSize),
                ct);
            return Ok(managerResult);
        }

        var result = await accountService.SearchCustomersAsync(
            currentUser, query.Search, query.Page, query.PageSize, ct);
        return Ok(result);
    }

    [HttpGet("{id}")]
    [Authorize(Policy = AuthorizationPolicies.Manager)]
    [EndpointSummary("Quản lý xem chi tiết khách hàng")]
    [EndpointDescription("Trả thông tin liên hệ, trạng thái tài khoản, khóa tự đặt lịch, số lần vắng mặt trong cửa sổ, thống kê lịch hẹn và thanh toán, danh sách thú cưng và 10 lịch hẹn gần nhất (FR-ACC-06). Không tìm thấy khách hàng trả 404 NOT_FOUND.")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var result = await accountService.GetCustomerDetailAsync(id, ct);
        return Ok(result);
    }

    [HttpPost("walk-in")]
    [Authorize(Policy = AuthorizationPolicies.Receptionist)]
    [EndpointSummary("Lễ tân ghi nhận khách vãng lai")]
    [EndpointDescription("Tạo khách hàng không có tài khoản đăng nhập. Trùng thông tin liên hệ trả 409 DUPLICATE_CONTACT, lễ tân chọn khách hiện có.")]
    public async Task<IActionResult> CreateWalkIn([FromBody] WalkInRequest request, CancellationToken ct)
    {
        var customerId = await accountService.CreateWalkInAsync(request.FullName, request.Phone, ct);
        return StatusCode(StatusCodes.Status201Created, new WalkInResponse(customerId));
    }

    [HttpPost("{id}/unlock-booking")]
    [Authorize(Policy = AuthorizationPolicies.Manager)]
    [EndpointSummary("Quản lý gỡ khóa quyền tự đặt lịch")]
    [EndpointDescription("Đặt IsBookingLocked = false để khách hàng tự đặt lịch trực tuyến trở lại (FR-BOOK-07, BR-15). Không tìm thấy khách hàng trả 404 NOT_FOUND; khách hàng không bị khóa trả 409 CUSTOMER_NOT_LOCKED. Thành công trả 204.")]
    public async Task<IActionResult> UnlockBooking(Guid id, CancellationToken ct)
    {
        await accountService.UnlockBookingAsync(id, ct);
        return NoContent();
    }

    [HttpPost("{id}/lock-account")]
    [Authorize(Policy = AuthorizationPolicies.Manager)]
    [EndpointSummary("Quản lý khóa tài khoản khách hàng")]
    [EndpointDescription("Đặt AppUser.IsActive = false, lưu thời điểm và lý do khóa (5–500 ký tự), thu hồi mọi refresh token của khách hàng (FR-ACC-07, BR-28). Không thay đổi lịch hẹn hiện có và không đổi trạng thái khóa tự đặt lịch. Không tìm thấy trả 404 NOT_FOUND; khách vãng lai trả 409 CUSTOMER_NO_ACCOUNT; tài khoản đã bị khóa trả 409 ACCOUNT_ALREADY_LOCKED. Trả về số lịch hẹn sắp tới.")]
    public async Task<IActionResult> LockAccount(
        Guid id, [FromBody] LockAccountRequest request, CancellationToken ct)
    {
        var upcomingAppointmentCount = await accountService.LockAccountAsync(
            id, request.Reason, User.ToCurrentUser().UserId, ct);
        return Ok(new LockAccountResponse(upcomingAppointmentCount));
    }

    [HttpPost("{id}/unlock-account")]
    [Authorize(Policy = AuthorizationPolicies.Manager)]
    [EndpointSummary("Quản lý mở khóa tài khoản khách hàng")]
    [EndpointDescription("Đặt AppUser.IsActive = true, xóa thời điểm và lý do khóa để khách hàng đăng nhập lại (FR-ACC-07, BR-28). Không đổi trạng thái khóa tự đặt lịch. Không tìm thấy trả 404 NOT_FOUND; khách vãng lai trả 409 CUSTOMER_NO_ACCOUNT; tài khoản đang hoạt động trả 409 ACCOUNT_NOT_LOCKED. Thành công trả 204.")]
    public async Task<IActionResult> UnlockAccount(Guid id, CancellationToken ct)
    {
        await accountService.UnlockAccountAsync(id, User.ToCurrentUser().UserId, ct);
        return NoContent();
    }

    [HttpPost("{id}/account")]
    [Authorize(Policy = AuthorizationPolicies.ReceptionistOrManager)]
    [EndpointSummary("Kích hoạt tài khoản cho khách vãng lai")]
    [EndpointDescription("Lễ tân hoặc quản lý tạo AppUser (Role = Customer, UserName = Customer.Phone) và liên kết vào hồ sơ khách vãng lai hiện có, giữ nguyên CustomerId, thú cưng và lịch sử hẹn. Không tìm thấy trả 404 NOT_FOUND; khách đã có tài khoản trả 409 CUSTOMER_ALREADY_HAS_ACCOUNT; mật khẩu không đạt yêu cầu trả 400 VALIDATION_ERROR. Thành công trả 201.")]
    public async Task<IActionResult> ActivateWalkInAccount(
        Guid id, [FromBody] ActivateWalkInAccountRequest request, CancellationToken ct)
    {
        var userId = await accountService.ActivateWalkInAccountAsync(
            id, request.Password, request.Email, User.ToCurrentUser().UserId, ct);
        return StatusCode(StatusCodes.Status201Created, new ActivateWalkInAccountResponse(userId));
    }
}
