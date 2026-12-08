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
}
