using Microsoft.Extensions.Logging;
using PetSpa.Application.Common;
using PetSpa.Application.Ports;
using PetSpa.Application.Services.Auth;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;
using Xunit;

namespace PetSpa.Domain.UnitTests;

public class AccountServiceAccountLockTests
{
    private static readonly Guid CustomerId = Guid.NewGuid();
    private static readonly Guid CustomerUserId = Guid.NewGuid();
    private static readonly Guid ManagerUserId = Guid.NewGuid();

    private sealed class RecordingLogger<T> : ILogger<T>
    {
        public List<(LogLevel Level, string Message)> Entries { get; } = [];

        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            Entries.Add((logLevel, formatter(state, exception)));
        }
    }

    private sealed class FakeAccountRepository : IAccountRepository
    {
        private readonly object gate = new();

        public CustomerAccountLockState? AccountState { get; set; }
        public int UpcomingAppointments { get; set; }
        public int LockCallCount { get; private set; }
        public int UnlockCallCount { get; private set; }
        public int ActivateCallCount { get; private set; }
        public string? LastActivatedEmail { get; private set; }
        public string? LastLockReason { get; private set; }
        public DateTimeOffset? LastLockedAt { get; private set; }
        public TaskCompletionSource? BothReadGate { get; set; }
        private int readCount;

        public async Task<CustomerAccountLockState?> GetAccountLockStateAsync(
            Guid customerId, CancellationToken ct = default)
        {
            CustomerAccountLockState? snapshot;
            lock (gate)
            {
                snapshot = AccountState;
                readCount++;
                if (BothReadGate is not null && readCount >= 2)
                    BothReadGate.TrySetResult();
            }

            if (BothReadGate is not null)
                await BothReadGate.Task;

            return snapshot;
        }

        public Task<int> LockAccountAsync(
            Guid customerId, string reason, DateTimeOffset now, CancellationToken ct = default)
        {
            lock (gate)
            {
                if (AccountState is null)
                    throw new BusinessException(ErrorCodes.NotFound);
                if (!AccountState.HasAccount)
                    throw new BusinessException(ErrorCodes.CustomerNoAccount);
                if (!AccountState.IsActive)
                    throw new BusinessException(ErrorCodes.AccountAlreadyLocked);

                AccountState = AccountState with { IsActive = false };
                LockCallCount++;
                LastLockReason = reason;
                LastLockedAt = now;
                return Task.FromResult(UpcomingAppointments);
            }
        }

        public Task UnlockAccountAsync(Guid customerId, CancellationToken ct = default)
        {
            lock (gate)
            {
                if (AccountState is null)
                    throw new BusinessException(ErrorCodes.NotFound);
                if (!AccountState.HasAccount)
                    throw new BusinessException(ErrorCodes.CustomerNoAccount);
                if (AccountState.IsActive)
                    throw new BusinessException(ErrorCodes.AccountNotLocked);

                AccountState = AccountState with { IsActive = true };
                UnlockCallCount++;
                return Task.CompletedTask;
            }
        }

        public Task<Guid> ActivateWalkInAccountAsync(
            Guid customerId, string password, string? email, CancellationToken ct = default)
        {
            lock (gate)
            {
                if (AccountState is null)
                    throw new BusinessException(ErrorCodes.NotFound);
                if (AccountState.HasAccount)
                    throw new BusinessException(ErrorCodes.CustomerAlreadyHasAccount);

                var userId = Guid.NewGuid();
                AccountState = AccountState with { UserId = userId, IsActive = true };
                ActivateCallCount++;
                LastActivatedEmail = email;
                return Task.FromResult(userId);
            }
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
    public async Task LockAccountAsync_ActiveAccount_TrimsReasonReturnsUpcomingCountAndLogsWithoutReason()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true),
            UpcomingAppointments = 3
        };
        var logger = new RecordingLogger<AccountService>();
        var service = new AccountService(accounts, new StubAutoCancelRepository(), logger);
        var reason = "Đặt nhiều lịch ảo, gây rối nhân viên";

        var upcomingCount = await service.LockAccountAsync(CustomerId, $"  {reason}  ", ManagerUserId);

        Assert.Equal(3, upcomingCount);
        Assert.Equal(1, accounts.LockCallCount);
        Assert.Equal(reason, accounts.LastLockReason);
        Assert.NotNull(accounts.LastLockedAt);
        Assert.False(accounts.AccountState!.IsActive);

        var entry = Assert.Single(logger.Entries);
        Assert.Equal(LogLevel.Information, entry.Level);
        Assert.Contains("CustomerAccountLocked", entry.Message);
        Assert.Contains(CustomerId.ToString(), entry.Message);
        Assert.Contains(ManagerUserId.ToString(), entry.Message);
        Assert.DoesNotContain(reason, entry.Message);
    }

    [Theory]
    [InlineData(5)]
    [InlineData(500)]
    public async Task LockAccountAsync_ReasonAtBoundaryLengths_Succeeds(int length)
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        await service.LockAccountAsync(CustomerId, new string('a', length), ManagerUserId);

        Assert.Equal(1, accounts.LockCallCount);
        Assert.Equal(length, accounts.LastLockReason!.Length);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("     ")]
    [InlineData("1234")]
    [InlineData("  1234  ")]
    public async Task LockAccountAsync_MissingOrTooShortReason_ThrowsValidationError(string? reason)
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.LockAccountAsync(CustomerId, reason, ManagerUserId));

        Assert.Equal(ErrorCodes.ValidationError, ex.Code);
        Assert.Equal(0, accounts.LockCallCount);
    }

    [Fact]
    public async Task LockAccountAsync_ReasonOver500Characters_ThrowsValidationError()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.LockAccountAsync(CustomerId, new string('x', 501), ManagerUserId));

        Assert.Equal(ErrorCodes.ValidationError, ex.Code);
        Assert.Equal(0, accounts.LockCallCount);
    }

    [Fact]
    public async Task LockAccountAsync_CustomerNotFound_ThrowsNotFound()
    {
        var accounts = new FakeAccountRepository { AccountState = null };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.LockAccountAsync(CustomerId, "Lý do hợp lệ", ManagerUserId));

        Assert.Equal(ErrorCodes.NotFound, ex.Code);
        Assert.Equal(0, accounts.LockCallCount);
    }

    [Fact]
    public async Task LockAccountAsync_WalkInCustomer_ThrowsCustomerNoAccount()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, null, false)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.LockAccountAsync(CustomerId, "Lý do hợp lệ", ManagerUserId));

        Assert.Equal(ErrorCodes.CustomerNoAccount, ex.Code);
        Assert.Equal(0, accounts.LockCallCount);
    }

    [Fact]
    public async Task LockAccountAsync_AlreadyLocked_ThrowsAccountAlreadyLocked()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, false)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.LockAccountAsync(CustomerId, "Lý do hợp lệ", ManagerUserId));

        Assert.Equal(ErrorCodes.AccountAlreadyLocked, ex.Code);
        Assert.Equal(0, accounts.LockCallCount);
    }

    [Fact]
    public async Task LockAccountAsync_ConcurrentManagers_OneSucceedsAndOneGetsAlreadyLocked()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true),
            UpcomingAppointments = 2,
            BothReadGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var task1 = service.LockAccountAsync(CustomerId, "Quản lý 1 khóa", ManagerUserId);
        var task2 = service.LockAccountAsync(CustomerId, "Quản lý 2 khóa", Guid.NewGuid());

        var results = await Task.WhenAll(
            task1.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Count: t.IsCompletedSuccessfully ? t.Result : -1, Error: t.Exception?.InnerException as BusinessException)),
            task2.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Count: t.IsCompletedSuccessfully ? t.Result : -1, Error: t.Exception?.InnerException as BusinessException)));

        var succeeded = Assert.Single(results, r => r.Success);
        var failed = Assert.Single(results, r => !r.Success);
        Assert.Equal(2, succeeded.Count);
        Assert.Equal(ErrorCodes.AccountAlreadyLocked, failed.Error?.Code);
        Assert.Equal(1, accounts.LockCallCount);
    }

    [Fact]
    public async Task UnlockAccountAsync_LockedAccount_UnlocksAndLogs()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, false)
        };
        var logger = new RecordingLogger<AccountService>();
        var service = new AccountService(accounts, new StubAutoCancelRepository(), logger);

        await service.UnlockAccountAsync(CustomerId, ManagerUserId);

        Assert.Equal(1, accounts.UnlockCallCount);
        Assert.True(accounts.AccountState!.IsActive);

        var entry = Assert.Single(logger.Entries);
        Assert.Equal(LogLevel.Information, entry.Level);
        Assert.Contains("CustomerAccountUnlocked", entry.Message);
        Assert.Contains(CustomerId.ToString(), entry.Message);
        Assert.Contains(ManagerUserId.ToString(), entry.Message);
    }

    [Fact]
    public async Task UnlockAccountAsync_CustomerNotFound_ThrowsNotFound()
    {
        var accounts = new FakeAccountRepository { AccountState = null };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.UnlockAccountAsync(CustomerId, ManagerUserId));

        Assert.Equal(ErrorCodes.NotFound, ex.Code);
        Assert.Equal(0, accounts.UnlockCallCount);
    }

    [Fact]
    public async Task UnlockAccountAsync_WalkInCustomer_ThrowsCustomerNoAccount()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, null, false)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.UnlockAccountAsync(CustomerId, ManagerUserId));

        Assert.Equal(ErrorCodes.CustomerNoAccount, ex.Code);
        Assert.Equal(0, accounts.UnlockCallCount);
    }

    [Fact]
    public async Task UnlockAccountAsync_ActiveAccount_ThrowsAccountNotLocked()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.UnlockAccountAsync(CustomerId, ManagerUserId));

        Assert.Equal(ErrorCodes.AccountNotLocked, ex.Code);
        Assert.Equal(0, accounts.UnlockCallCount);
    }

    [Fact]
    public async Task UnlockAccountAsync_ConcurrentManagers_OneSucceedsAndOneGetsNotLocked()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, false),
            BothReadGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var task1 = service.UnlockAccountAsync(CustomerId, ManagerUserId);
        var task2 = service.UnlockAccountAsync(CustomerId, Guid.NewGuid());

        var results = await Task.WhenAll(
            task1.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Error: t.Exception?.InnerException as BusinessException)),
            task2.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Error: t.Exception?.InnerException as BusinessException)));

        Assert.Single(results, r => r.Success);
        var failed = Assert.Single(results, r => !r.Success);
        Assert.Equal(ErrorCodes.AccountNotLocked, failed.Error?.Code);
        Assert.Equal(1, accounts.UnlockCallCount);
    }

    [Fact]
    public async Task ActivateWalkInAccountAsync_WalkInCustomer_ActivatesTrimsEmailAndLogsWithoutPassword()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, null, false)
        };
        var logger = new RecordingLogger<AccountService>();
        var service = new AccountService(accounts, new StubAutoCancelRepository(), logger);
        const string password = "Password@123";

        var userId = await service.ActivateWalkInAccountAsync(
            CustomerId, password, "  walkin@petspa.vn  ", ManagerUserId);

        Assert.NotEqual(Guid.Empty, userId);
        Assert.Equal(1, accounts.ActivateCallCount);
        Assert.Equal("walkin@petspa.vn", accounts.LastActivatedEmail);
        Assert.True(accounts.AccountState!.HasAccount);
        Assert.True(accounts.AccountState.IsActive);

        var entry = Assert.Single(logger.Entries);
        Assert.Equal(LogLevel.Information, entry.Level);
        Assert.Contains("WalkInAccountActivated", entry.Message);
        Assert.DoesNotContain(password, entry.Message);
    }

    [Fact]
    public async Task ActivateWalkInAccountAsync_CustomerNotFound_ThrowsNotFound()
    {
        var accounts = new FakeAccountRepository { AccountState = null };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.ActivateWalkInAccountAsync(CustomerId, "Password@123", null, ManagerUserId));

        Assert.Equal(ErrorCodes.NotFound, ex.Code);
        Assert.Equal(0, accounts.ActivateCallCount);
    }

    [Fact]
    public async Task ActivateWalkInAccountAsync_AlreadyHasAccount_ThrowsCustomerAlreadyHasAccount()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, CustomerUserId, true)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var ex = await Assert.ThrowsAsync<BusinessException>(
            () => service.ActivateWalkInAccountAsync(CustomerId, "Password@123", null, ManagerUserId));

        Assert.Equal(ErrorCodes.CustomerAlreadyHasAccount, ex.Code);
        Assert.Equal(0, accounts.ActivateCallCount);
    }

    [Fact]
    public async Task ActivateWalkInAccountAsync_ConcurrentActors_OneSucceedsAndOneGetsAlreadyHasAccount()
    {
        var accounts = new FakeAccountRepository
        {
            AccountState = new CustomerAccountLockState(CustomerId, null, false),
            BothReadGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously)
        };
        var service = new AccountService(accounts, new StubAutoCancelRepository(), new RecordingLogger<AccountService>());

        var task1 = service.ActivateWalkInAccountAsync(CustomerId, "Password@123", null, ManagerUserId);
        var task2 = service.ActivateWalkInAccountAsync(CustomerId, "Password@123", null, Guid.NewGuid());

        var results = await Task.WhenAll(
            task1.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Error: t.Exception?.InnerException as BusinessException)),
            task2.ContinueWith(t => (Success: t.IsCompletedSuccessfully, Error: t.Exception?.InnerException as BusinessException)));

        Assert.Single(results, r => r.Success);
        var failed = Assert.Single(results, r => !r.Success);
        Assert.Equal(ErrorCodes.CustomerAlreadyHasAccount, failed.Error?.Code);
        Assert.Equal(1, accounts.ActivateCallCount);
    }
}
