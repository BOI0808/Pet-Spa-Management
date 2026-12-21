using Microsoft.Extensions.Logging.Abstractions;
using PetSpa.Application.Common;
using PetSpa.Application.Ports;
using PetSpa.Application.Security;
using PetSpa.Application.Services.Auth;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;
using Xunit;

namespace PetSpa.Domain.UnitTests;

public class AccountServiceMeTests
{
    private static readonly Guid UserId = Guid.NewGuid();

    private sealed class FakeAccountRepository : IAccountRepository
    {
        public MeProfile? Profile { get; set; }
        public (Guid UserId, string? Email)? LastManagerEmailUpdate { get; private set; }
        public (Guid UserId, string FullName, string? Phone, string? Email)? LastCustomerUpdate { get; private set; }
        public (Guid UserId, string FullName)? LastStaffUpdate { get; private set; }

        public Task<MeProfile?> GetMeAsync(Guid userId, CancellationToken ct = default) =>
            Task.FromResult(Profile);

        public Task UpdateCustomerProfileAsync(
            Guid userId, string fullName, string? phone, string? email, CancellationToken ct = default)
        {
            LastCustomerUpdate = (userId, fullName, phone, email);
            return Task.CompletedTask;
        }

        public Task UpdateStaffFullNameAsync(Guid userId, string fullName, CancellationToken ct = default)
        {
            LastStaffUpdate = (userId, fullName);
            return Task.CompletedTask;
        }

        public Task UpdateManagerEmailAsync(Guid userId, string? email, CancellationToken ct = default)
        {
            LastManagerEmailUpdate = (userId, email);
            if (Profile is not null && Profile.UserId == userId)
                Profile = Profile with { Email = email };
            return Task.CompletedTask;
        }

        public Task<Guid> CreateCustomerAccountAsync(
            string phone, string fullName, string? email, string password, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<Guid> CreateWalkInAsync(string fullName, string phone, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<PagedResult<CustomerSummary>> SearchCustomersAsync(
            string? phone, bool lockedOnly, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<bool?> GetBookingLockStateAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task UnlockBookingAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<PagedResult<CustomerListItem>> ListCustomersForManagerAsync(
            CustomerListFilter filter, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<CustomerCounts> GetCustomerCountsAsync(CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<CustomerDetail?> GetCustomerDetailAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<CustomerAccountLockState?> GetAccountLockStateAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<int> LockAccountAsync(
            Guid customerId, string reason, DateTimeOffset now, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task UnlockAccountAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<Guid> ActivateWalkInAccountAsync(
            Guid customerId, string password, string? email, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    private sealed class StubAutoCancelRepository : IAutoCancelRepository
    {
        public Task<IReadOnlyList<Guid>> ListNoShowCandidateIdsAsync(DateTimeOffset cutoff, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<IReadOnlyList<Guid>> ListExpiredCostConfirmationAppointmentIdsAsync(DateTimeOffset now, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<NoShowLockRule> GetNoShowLockRuleAsync(CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<int> CountNoShowsSinceAsync(Guid customerId, DateTimeOffset since, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task LockBookingAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    [Fact]
    public async Task UpdateMeAsync_Manager_UpdatesAndReturnsTrimmedEmail_IgnoringFullNameAndPhone()
    {
        var accounts = new FakeAccountRepository
        {
            Profile = new MeProfile(UserId, "0909000001", UserRole.Manager, null, null, null, null)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), NullLogger<AccountService>.Instance);
        var manager = new CurrentUser(UserId, UserRole.Manager);

        await service.UpdateMeAsync(manager, "Ignored Name", "0909999999", "  manager@petspa.test  ");
        var me = await service.GetMeAsync(manager);

        Assert.Equal((UserId, "manager@petspa.test"), accounts.LastManagerEmailUpdate);
        Assert.Null(accounts.LastCustomerUpdate);
        Assert.Null(accounts.LastStaffUpdate);
        Assert.Equal("manager@petspa.test", me.Email);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task UpdateMeAsync_Manager_WithBlankOrNullEmail_ClearsEmail(string? rawEmail)
    {
        var accounts = new FakeAccountRepository
        {
            Profile = new MeProfile(UserId, "0909000001", UserRole.Manager, null, null, null, "old@petspa.test")
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), NullLogger<AccountService>.Instance);
        var manager = new CurrentUser(UserId, UserRole.Manager);

        await service.UpdateMeAsync(manager, null, null, rawEmail);
        var me = await service.GetMeAsync(manager);

        Assert.Equal((UserId, (string?)null), accounts.LastManagerEmailUpdate);
        Assert.Null(me.Email);
    }

    [Fact]
    public async Task UpdateMeAsync_Staff_UpdatesFullNameOnly()
    {
        var accounts = new FakeAccountRepository();
        var service = new AccountService(accounts, new StubAutoCancelRepository(), NullLogger<AccountService>.Instance);
        var staff = new CurrentUser(UserId, UserRole.Staff);

        await service.UpdateMeAsync(staff, "  Nguyễn Văn An  ", "0909999999", "staff@petspa.test");

        Assert.Equal((UserId, "Nguyễn Văn An"), accounts.LastStaffUpdate);
        Assert.Null(accounts.LastManagerEmailUpdate);
        Assert.Null(accounts.LastCustomerUpdate);
    }

    [Fact]
    public async Task UpdateMeAsync_Customer_RequiresFullName()
    {
        var accounts = new FakeAccountRepository();
        var service = new AccountService(accounts, new StubAutoCancelRepository(), NullLogger<AccountService>.Instance);
        var customer = new CurrentUser(UserId, UserRole.Customer);

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.UpdateMeAsync(customer, "   ", null, "kh@petspa.test"));

        Assert.Equal(ErrorCodes.ValidationError, ex.Code);
        Assert.Null(accounts.LastCustomerUpdate);
    }
}
