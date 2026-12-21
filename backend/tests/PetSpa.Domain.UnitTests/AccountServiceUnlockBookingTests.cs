using Microsoft.Extensions.Logging.Abstractions;
using PetSpa.Application.Common;
using PetSpa.Application.Ports;
using PetSpa.Application.Security;
using PetSpa.Application.Services.Auth;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;
using Xunit;

namespace PetSpa.Domain.UnitTests;

public class AccountServiceUnlockBookingTests
{
    private static readonly Guid CustomerId = Guid.NewGuid();

    private sealed class FakeAccountRepository : IAccountRepository
    {
        // null = không có khách hàng.
        public bool? LockState { get; set; }
        public List<Guid> Unlocked { get; } = [];
        public bool? LastLockedOnly { get; private set; }

        public Task<bool?> GetBookingLockStateAsync(Guid customerId, CancellationToken ct = default) =>
            Task.FromResult(LockState);

        public Task UnlockBookingAsync(Guid customerId, CancellationToken ct = default)
        {
            Unlocked.Add(customerId);
            return Task.CompletedTask;
        }

        public Task<PagedResult<CustomerSummary>> SearchCustomersAsync(
            string? phone, bool lockedOnly, int page, int pageSize, CancellationToken ct = default)
        {
            LastLockedOnly = lockedOnly;
            return Task.FromResult(new PagedResult<CustomerSummary>([], page, pageSize, 0));
        }

        public Task<Guid> CreateCustomerAccountAsync(
            string phone, string fullName, string? email, string password, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<MeProfile?> GetMeAsync(Guid userId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task UpdateCustomerProfileAsync(
            Guid userId, string fullName, string? phone, string? email, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task UpdateStaffFullNameAsync(Guid userId, string fullName, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task UpdateManagerEmailAsync(Guid userId, string? email, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<Guid> CreateWalkInAsync(string fullName, string phone, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public CustomerListFilter? LastManagerFilter { get; private set; }
        public CustomerCounts CountsToReturn { get; set; } = new(0, 0, 0, 0, 0);

        public Task<PagedResult<CustomerListItem>> ListCustomersForManagerAsync(
            CustomerListFilter filter, CancellationToken ct = default)
        {
            LastManagerFilter = filter;
            return Task.FromResult(new PagedResult<CustomerListItem>([], filter.Page, filter.PageSize, 0));
        }

        public Task<CustomerCounts> GetCustomerCountsAsync(CancellationToken ct = default) =>
            Task.FromResult(CountsToReturn);

        public CustomerDetail? DetailToReturn { get; set; }

        public Task<CustomerDetail?> GetCustomerDetailAsync(Guid customerId, CancellationToken ct = default) =>
            Task.FromResult(DetailToReturn);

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

    private sealed class FakeAutoCancelRepository : IAutoCancelRepository
    {
        public NoShowLockRule Rule { get; set; } = new(3, 30);
        public int NoShowCount { get; set; }

        public Task<IReadOnlyList<Guid>> ListNoShowCandidateIdsAsync(DateTimeOffset cutoff, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<IReadOnlyList<Guid>> ListExpiredCostConfirmationAppointmentIdsAsync(DateTimeOffset now, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<NoShowLockRule> GetNoShowLockRuleAsync(CancellationToken ct = default) =>
            Task.FromResult(Rule);
        public Task<int> CountNoShowsSinceAsync(Guid customerId, DateTimeOffset since, CancellationToken ct = default) =>
            Task.FromResult(NoShowCount);
        public Task LockBookingAsync(Guid customerId, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    [Fact]
    public async Task UnlockBookingAsync_LockedCustomer_Unlocks()
    {
        var accounts = new FakeAccountRepository { LockState = true };
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        await service.UnlockBookingAsync(CustomerId);

        Assert.Equal(CustomerId, Assert.Single(accounts.Unlocked));
    }

    [Fact]
    public async Task UnlockBookingAsync_CustomerNotLocked_ThrowsCustomerNotLocked()
    {
        var accounts = new FakeAccountRepository { LockState = false };
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        var ex = await Assert.ThrowsAsync<BusinessException>(() => service.UnlockBookingAsync(CustomerId));

        Assert.Equal(ErrorCodes.CustomerNotLocked, ex.Code);
        Assert.Empty(accounts.Unlocked);
    }

    [Fact]
    public async Task UnlockBookingAsync_CustomerNotFound_ThrowsNotFound()
    {
        var accounts = new FakeAccountRepository { LockState = null };
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        var ex = await Assert.ThrowsAsync<BusinessException>(() => service.UnlockBookingAsync(CustomerId));

        Assert.Equal(ErrorCodes.NotFound, ex.Code);
        Assert.Empty(accounts.Unlocked);
    }

    [Fact]
    public async Task SearchCustomersAsync_Manager_OnlyLockedCustomers()
    {
        var accounts = new FakeAccountRepository();
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        await service.SearchCustomersAsync(new CurrentUser(Guid.NewGuid(), UserRole.Manager), null, 1, 20);

        Assert.True(accounts.LastLockedOnly);
    }

    [Fact]
    public async Task SearchCustomersAsync_Receptionist_AllCustomers()
    {
        var accounts = new FakeAccountRepository();
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        await service.SearchCustomersAsync(new CurrentUser(Guid.NewGuid(), UserRole.Staff), "0900", 1, 20);

        Assert.False(accounts.LastLockedOnly);
    }

    [Fact]
    public async Task ListCustomersForManagerAsync_ClampsPagingAndTrimsSearch_ReturnsCounts()
    {
        var accounts = new FakeAccountRepository
        {
            CountsToReturn = new CustomerCounts(10, 6, 1, 3, 2)
        };
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        var result = await service.ListCustomersForManagerAsync(
            new CustomerListFilter("  anh  ", CustomerAccountStatus.Active, true, CustomerSort.LastAppointmentDesc, 0, 500));

        Assert.NotNull(accounts.LastManagerFilter);
        Assert.Equal("anh", accounts.LastManagerFilter!.Search);
        Assert.Equal(1, accounts.LastManagerFilter.Page);
        Assert.Equal(100, accounts.LastManagerFilter.PageSize);
        Assert.Equal(CustomerAccountStatus.Active, accounts.LastManagerFilter.AccountStatus);
        Assert.True(accounts.LastManagerFilter.BookingLocked);
        Assert.Equal(CustomerSort.LastAppointmentDesc, accounts.LastManagerFilter.Sort);
        Assert.Equal(10, result.Counts.All);
        Assert.Equal(6, result.Counts.Active);
        Assert.Equal(1, result.Counts.Locked);
        Assert.Equal(3, result.Counts.NoAccount);
        Assert.Equal(2, result.Counts.BookingLocked);
    }

    [Fact]
    public async Task ListCustomersForManagerAsync_WhitespaceSearch_BecomesNull()
    {
        var accounts = new FakeAccountRepository();
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        await service.ListCustomersForManagerAsync(
            new CustomerListFilter("   ", null, null, CustomerSort.CreatedAtDesc, 1, 20));

        Assert.NotNull(accounts.LastManagerFilter);
        Assert.Null(accounts.LastManagerFilter!.Search);
    }

    [Fact]
    public async Task GetCustomerDetailAsync_ExistingCustomer_EnrichesNoShowWindow()
    {
        var accounts = new FakeAccountRepository
        {
            DetailToReturn = new CustomerDetail(
                CustomerId,
                "Nguyễn Thị Lan",
                "0901234567",
                "lan@example.com",
                DateTimeOffset.UtcNow,
                true,
                CustomerAccountStatus.Active,
                null,
                null,
                false,
                null,
                0,
                0,
                new CustomerStats(5, 1, 3, 1, 1, 500000m),
                [],
                [])
        };
        var autoCancel = new FakeAutoCancelRepository
        {
            Rule = new NoShowLockRule(3, 30),
            NoShowCount = 2
        };
        var service = new AccountService(accounts, autoCancel, NullLogger<AccountService>.Instance);

        var detail = await service.GetCustomerDetailAsync(CustomerId);

        Assert.Equal(CustomerId, detail.CustomerId);
        Assert.Equal(2, detail.NoShowCountInWindow);
        Assert.Equal(30, detail.NoShowWindowDays);
        Assert.Equal(500000m, detail.Stats.TotalPaid);
    }

    [Fact]
    public async Task GetCustomerDetailAsync_NotFound_ThrowsNotFound()
    {
        var accounts = new FakeAccountRepository { DetailToReturn = null };
        var service = new AccountService(accounts, new FakeAutoCancelRepository(), NullLogger<AccountService>.Instance);

        var ex = await Assert.ThrowsAsync<BusinessException>(() => service.GetCustomerDetailAsync(CustomerId));

        Assert.Equal(ErrorCodes.NotFound, ex.Code);
    }
}
