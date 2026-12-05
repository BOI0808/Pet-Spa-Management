using PetSpa.Application.Common;
using PetSpa.Application.Ports;
using PetSpa.Application.Security;
using PetSpa.Application.Services.Assignment;
using PetSpa.Application.Services.Booking;
using PetSpa.Application.Services.Notifications;
using PetSpa.Application.Services.Payments;
using PetSpa.Domain.Entities;
using PetSpa.Domain.Enums;
using PetSpa.Domain.Exceptions;
using PetSpa.Domain.Services;
using Xunit;

namespace PetSpa.Domain.UnitTests;

public class PaymentAmountVerificationTests
{
    private static readonly TimeZoneInfo StoreTimeZone =
        TimeZoneInfo.CreateCustomTimeZone("StoreTime", TimeSpan.FromHours(7), "StoreTime", "StoreTime");

    private static readonly Guid BathId = Guid.NewGuid();
    private static readonly Guid CustomerUserId = Guid.NewGuid();
    private static readonly Guid StaffUserId = Guid.NewGuid();

    private static readonly IReadOnlyList<SizeRule> DogSizeRules =
    [
        new() { Species = Species.Dog, Criterion = SizeCriterion.Weight, SmallUpper = 10m, MediumUpper = 25m },
        new() { Species = Species.Dog, Criterion = SizeCriterion.Height, SmallUpper = 35m, MediumUpper = 55m },
    ];

    private static readonly IReadOnlyList<WeightTolerance> DogTolerances =
    [
        new() { Species = Species.Dog, FromGroup = SizeGroup.Small, ToGroup = SizeGroup.Medium, ToleranceKg = 1.0m },
        new() { Species = Species.Dog, FromGroup = SizeGroup.Medium, ToGroup = SizeGroup.Large, ToleranceKg = 1.5m },
    ];

    private static readonly IReadOnlyList<ServicePricing> SpaPricing =
    [
        new() { ServiceId = BathId, Species = Species.Dog, SizeGroup = SizeGroup.Small, Price = 120_000m },
        new() { ServiceId = BathId, Species = Species.Dog, SizeGroup = SizeGroup.Medium, Price = 200_000m },
        new() { ServiceId = BathId, Species = Species.Dog, SizeGroup = SizeGroup.Large, Price = 300_000m },
    ];

    private static readonly IReadOnlyList<HotelPricing> HotelPricingList =
    [
        new() { Species = Species.Dog, SizeGroup = SizeGroup.Small, PricePerNight = 200_000m, FoodPerNight = 50_000m },
        new() { Species = Species.Dog, SizeGroup = SizeGroup.Medium, PricePerNight = 280_000m, FoodPerNight = 70_000m },
        new() { Species = Species.Dog, SizeGroup = SizeGroup.Large, PricePerNight = 380_000m, FoodPerNight = 90_000m },
    ];

    private sealed class NoOpConcurrencyGuard : IConcurrencyGuard
    {
        public Task<T> RunAsync<T>(Func<Task<T>> work, CancellationToken ct = default) => work();
        public Task RunAsync(Func<Task> work, CancellationToken ct = default) => work();
        public Task LockSpaDayAsync(DateOnly day, CancellationToken ct = default) => Task.CompletedTask;
        public Task LockHotelGroupAsync(Species species, SizeGroup sizeGroup, CancellationToken ct = default) => Task.CompletedTask;
        public Task LockAppointmentAsync(Guid appointmentId, CancellationToken ct = default) => Task.CompletedTask;
        public Task LockPaymentAsync(Guid paymentId, CancellationToken ct = default) => Task.CompletedTask;
    }

    private sealed class InMemoryPaymentRepository : IPaymentRepository
    {
        public List<Payment> Items { get; } = [];
        public List<PaymentTransaction> Transactions { get; } = [];
        public Dictionary<Guid, AppointmentStatus> AppointmentStatuses { get; } = [];

        public Task<Payment?> FindAsync(Guid paymentId, CancellationToken ct = default) =>
            Task.FromResult(Items.FirstOrDefault(p => p.PaymentId == paymentId));

        public Task<PaymentWithAppointmentStatus?> FindWithAppointmentStatusAsync(Guid paymentId, CancellationToken ct = default)
        {
            var payment = Items.FirstOrDefault(p => p.PaymentId == paymentId);
            if (payment is null) return Task.FromResult<PaymentWithAppointmentStatus?>(null);
            var status = AppointmentStatuses.TryGetValue(payment.AppointmentId, out var s) ? s : AppointmentStatus.Confirmed;
            return Task.FromResult<PaymentWithAppointmentStatus?>(new PaymentWithAppointmentStatus(payment, status));
        }

        public Task<AppointmentStatus?> GetAppointmentStatusAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult<AppointmentStatus?>(
                AppointmentStatuses.TryGetValue(appointmentId, out var s) ? s : null);

        public Task<IReadOnlyList<Payment>> ListByAppointmentAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<Payment>>(Items.Where(p => p.AppointmentId == appointmentId).ToList());

        public Task<PagedResult<Payment>> ListAsync(PaymentStatus? status, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public void Add(Payment payment) => Items.Add(payment);

        public Task SaveChangesAsync(CancellationToken ct = default) => Task.CompletedTask;

        public Task AddTransactionAsync(PaymentTransaction transaction, CancellationToken ct = default)
        {
            Transactions.Add(transaction);
            return Task.CompletedTask;
        }

        public Task<Guid?> FindPaymentIdByTxnRefAsync(string txnRef, CancellationToken ct = default) =>
            Task.FromResult(Transactions.FirstOrDefault(t => t.TxnRef == txnRef)?.PaymentId);

        public Task<PaymentTransaction?> FindTransactionByTxnRefAsync(string txnRef, CancellationToken ct = default) =>
            Task.FromResult(Transactions.FirstOrDefault(t => t.TxnRef == txnRef));

        public Task UpdateStayAmountAsync(Guid appointmentId, decimal newAmount, CancellationToken ct = default)
        {
            foreach (var p in Items.Where(p =>
                p.AppointmentId == appointmentId && p.Kind == PaymentKind.Stay && p.Status == PaymentStatus.Unpaid))
            {
                p.Amount = newAmount;
            }
            return Task.CompletedTask;
        }
    }

    private sealed class FakePetRepository(Pet pet) : IPetRepository
    {
        public Task<Guid?> FindCustomerIdByUserIdAsync(Guid userId, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<bool> CustomerExistsAsync(Guid customerId, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyList<SizeRule>> GetSizeRulesAsync(Species species, CancellationToken ct = default) =>
            Task.FromResult(DogSizeRules);
        public Task<IReadOnlyList<WeightTolerance>> GetWeightTolerancesAsync(Species species, CancellationToken ct = default) =>
            Task.FromResult(DogTolerances);
        public Task<PetWithOwner?> FindWithOwnerAsync(Guid petId, bool asNoTracking = false, CancellationToken ct = default) =>
            Task.FromResult<PetWithOwner?>(pet.PetId == petId ? new PetWithOwner(pet, CustomerUserId) : null);
        public Task<(IReadOnlyList<Pet> Items, int Total)> ListActiveByCustomerAsync(Guid customerId, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<bool> IsAssignedToStaffAsync(Guid petId, Guid staffUserId, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<bool> HasAppointmentsAsync(Guid petId, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public void Add(Pet p) => throw new NotImplementedException();
        public void Remove(Pet p) => throw new NotImplementedException();
        public Task SaveChangesAsync(CancellationToken ct = default) => Task.CompletedTask;
    }

    private sealed class FakePaymentAmountRepository(Species species, SizeGroup initialGroup, AppointmentStatus status) : IPaymentAmountRepository
    {
        public SizeGroup CurrentGroup { get; set; } = initialGroup;
        public AppointmentStatus CurrentStatus { get; set; } = status;

        public Task<SpaAmountSnapshot?> GetSpaAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult<SpaAmountSnapshot?>(new SpaAmountSnapshot(
                species, CurrentGroup, CurrentStatus, [BathId], SpaPricing));

        public Task<SpaAmountSnapshot?> GetSpaAsync(Guid appointmentId, IReadOnlyList<Guid> serviceIds, CancellationToken ct = default) =>
            Task.FromResult<SpaAmountSnapshot?>(new SpaAmountSnapshot(
                species, CurrentGroup, CurrentStatus, serviceIds, SpaPricing));

        public Task<StayAmountSnapshot?> GetStayAsync(Guid appointmentId, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<LateFeeConfig> GetLateFeeConfigAsync(CancellationToken ct = default) =>
            Task.FromResult(new LateFeeConfig(30, 60, 50_000m));
    }

    private sealed class FakeBookingRepository : IBookingRepository
    {
        public Task<IReadOnlyList<BookableService>> FindBookableServicesAsync(
            IReadOnlyList<Guid> serviceIds, Species species, SizeGroup sizeGroup, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<int> GetBufferMinutesAsync(CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyList<StaffShift>> ListSpaStaffShiftsAsync(DateTimeOffset from, DateTimeOffset to, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<IReadOnlyList<HeldBooking>> ListHeldBookingsAsync(DateTimeOffset from, DateTimeOffset to, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<IReadOnlyList<ServicePricing>> ListPricingAsync(
            IReadOnlyList<Guid> serviceIds, Species species, SizeGroup sizeGroup, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<ServicePricing>>(
                SpaPricing.Where(p => serviceIds.Contains(p.ServiceId) && p.Species == species && p.SizeGroup == sizeGroup).ToList());
        public void AddSpaAppointment(SpaAppointment appointment, IReadOnlyList<Guid> serviceIds) => throw new NotImplementedException();
        public Task<bool> IsBookingLockedAsync(Guid customerId, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<PagedResult<AppointmentListItem>> ListAppointmentsAsync(
            AppointmentType? type, AppointmentStatus? status, DateOnly? date, AppointmentSort? sort, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    private sealed class FakeHotelCatalogRepository : IHotelCatalogRepository
    {
        public Task<HotelPricingSnapshot> GetPricingAsync(CancellationToken ct = default) =>
            Task.FromResult(new HotelPricingSnapshot(HotelPricingList, 50_000m));

        public Task AddCageAsync(Cage cage, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<bool> UpdateCageAsync(Guid cageId, string? code, Species? species, SizeGroup? sizeGroup, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<bool> SetCageActiveAsync(Guid cageId, bool isActive, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<PagedResult<CageStatus>> ListCagesAsync(int page, int pageSize, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyList<SizeRule>> GetSizeRulesAsync(CancellationToken ct = default) => throw new NotImplementedException();
        public Task SavePricingAsync(IReadOnlyList<HotelPricing> pricing, decimal lateFeePerBlock, CancellationToken ct = default) => throw new NotImplementedException();
    }

    private sealed class InMemoryCostConfirmationRepository : ICostConfirmationRepository
    {
        public List<CostConfirmation> Items { get; } = [];

        public Task<int> GetTimeoutMinutesAsync(CancellationToken ct = default) => Task.FromResult(30);
        public void Add(CostConfirmation confirmation) => Items.Add(confirmation);

        public Task<bool> HasPendingAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult(Items.Any(c => c.AppointmentId == appointmentId && c.Status == ConfirmationStatus.Pending));

        public Task<CostConfirmation?> FindPendingAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult(Items.FirstOrDefault(c => c.AppointmentId == appointmentId && c.Status == ConfirmationStatus.Pending));
    }

    private sealed class FakeHotelAssignmentRepository(HotelAppointment stay, Cage? cage = null) : IHotelAssignmentRepository
    {
        public Task<Appointment?> FindAppointmentAsync(Guid appointmentId, bool asNoTracking = false, CancellationToken ct = default) =>
            Task.FromResult<Appointment?>(stay.AppointmentId == appointmentId ? stay : null);

        public Task<HotelAppointmentWithSpecies?> FindHotelAppointmentAsync(Guid appointmentId, bool asNoTracking = false, CancellationToken ct = default) =>
            Task.FromResult<HotelAppointmentWithSpecies?>(
                stay.AppointmentId == appointmentId ? new HotelAppointmentWithSpecies(stay, Species.Dog) : null);

        public Task<Cage?> FindCageAsync(Guid cageId, CancellationToken ct = default) =>
            Task.FromResult(cage?.CageId == cageId ? cage : null);

        public Task<IReadOnlyList<Cage>> ListActiveCagesAsync(Species species, SizeGroup sizeGroup, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<IReadOnlyList<HotelAppointment>> ListAssignedStaysAsync(Species species, SizeGroup sizeGroup, DateTimeOffset checkIn, DateTimeOffset checkOut, CancellationToken ct = default) =>
            throw new NotImplementedException();

        public Task<bool> IsCageOccupiedAsync(Guid cageId, Guid currentAppointmentId, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    private sealed class FakeAppointmentChangeRepository(Appointment appointment) : IAppointmentChangeRepository
    {
        public Task<AppointmentWithOwner?> FindWithOwnerAsync(Guid appointmentId, bool asNoTracking = false, CancellationToken ct = default) =>
            Task.FromResult<AppointmentWithOwner?>(
                appointment.AppointmentId == appointmentId ? new AppointmentWithOwner(appointment, CustomerUserId) : null);

        public Task<int> GetChangeDeadlineMinutesAsync(CancellationToken ct = default) => throw new NotImplementedException();
        public Task ReplaceServicesAsync(Guid appointmentId, IReadOnlyList<Guid> serviceIds, CancellationToken ct = default) => throw new NotImplementedException();
        public Task RemoveStaffAssignmentsAsync(Guid appointmentId, CancellationToken ct = default) => throw new NotImplementedException();
        public Task ReleaseStaffHoldsAsync(Guid appointmentId, CancellationToken ct = default) => Task.CompletedTask;
        public Task<IReadOnlyList<Guid>> ListHoldingStaffIdsAsync(Guid appointmentId, CancellationToken ct = default) => throw new NotImplementedException();
    }

    private sealed class FakeTimeZoneProvider : IStoreTimeZoneProvider
    {
        public TimeZoneInfo GetStoreTimeZone() => StoreTimeZone;
    }

    private sealed class FakeAssignmentRepository(SpaAppointment appointment) : IAssignmentRepository
    {
        public Task<AppointmentType?> FindAppointmentTypeAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult<AppointmentType?>(AppointmentType.Spa);

        public Task<SpaAppointment?> FindSpaAppointmentAsync(Guid appointmentId, CancellationToken ct = default) =>
            Task.FromResult<SpaAppointment?>(appointment.AppointmentId == appointmentId ? appointment : null);

        public Task<SpaAppointmentWindow?> FindSpaWindowAsync(Guid appointmentId, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<int> GetSuggestLookbackDaysAsync(CancellationToken ct = default) => throw new NotImplementedException();
        public Task<int> GetHoldMinutesAsync(CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyList<StaffCandidate>> ListSpaStaffCandidatesAsync(DateTimeOffset since, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyList<StaffAssignment>> ListHoldingAssignmentsAsync(DateTimeOffset windowStart, DateTimeOffset windowEnd, CancellationToken ct = default) => throw new NotImplementedException();
        public Task<IReadOnlyDictionary<Guid, string>> ListActiveSpaStaffNamesAsync(IReadOnlyCollection<Guid> staffIds, CancellationToken ct = default) => throw new NotImplementedException();
        public void AddStaffAssignments(IReadOnlyList<AppointmentStaff> assignments) => throw new NotImplementedException();
    }

    private sealed class FakeQueryRepository : IAppointmentQueryRepository
    {
        public Task<PagedResult<AppointmentListItem>> ListByCustomerUserAsync(
            Guid customerUserId, AppointmentType? type, AppointmentStatus? status, Guid? petId, DateOnly? date,
            AppointmentSort? sort, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<AppointmentDetailData?> FindDetailAsync(Guid appointmentId, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<PagedResult<AppointmentListItem>> ListBySpaStaffUserAsync(
            Guid staffUserId, AppointmentType? type, AppointmentStatus? status, DateOnly? date,
            AppointmentSort? sort, int page, int pageSize, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<bool> IsAssignedToSpaStaffAsync(Guid appointmentId, Guid staffUserId, CancellationToken ct = default) =>
            Task.FromResult(true);
    }

    private sealed class FakeStaffRoleReader(StaffRole role) : IStaffRoleReader
    {
        public Task<StaffRole?> GetStaffRoleAsync(Guid userId, CancellationToken ct = default) => Task.FromResult<StaffRole?>(role);
    }

    private sealed class FakePhotoRepository(Guid appointmentId) : IPhotoRepository
    {
        public Task<Guid?> FindStaffIdByUserIdAsync(Guid userId, CancellationToken ct = default) =>
            Task.FromResult<Guid?>(Guid.NewGuid());
        public Task<IReadOnlyList<AppointmentPhoto>> ListByAppointmentAsync(Guid id, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<AppointmentPhoto>>(id == appointmentId
                ? [new AppointmentPhoto { PhotoId = Guid.NewGuid(), AppointmentId = appointmentId, Kind = PhotoKind.After, UploadedAt = DateTimeOffset.UtcNow }]
                : []);
        public Task<DateTimeOffset?> FindLatestBeforeUploadedAtAsync(Guid id, CancellationToken ct = default) =>
            Task.FromResult<DateTimeOffset?>(DateTimeOffset.UtcNow);
        public Task<int> GetValidityDaysAsync(CancellationToken ct = default) =>
            Task.FromResult(7);
        public void Add(AppointmentPhoto photo) => throw new NotImplementedException();
    }

    private sealed class FakePhotoStorage : IPhotoStorage
    {
        public Task UploadAsync(string storageKey, Stream content, string contentType, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<string> CreateTemporaryUrlAsync(string storageKey, CancellationToken ct = default) =>
            throw new NotImplementedException();
    }

    private sealed class FakeSpaProgressRepository(Guid appointmentId) : ISpaProgressRepository
    {
        public Task<bool> HasPendingCostConfirmationAsync(Guid id, CancellationToken ct = default) =>
            Task.FromResult(false);
        public Task<AppointmentService?> FindServiceAsync(Guid id, Guid serviceId, CancellationToken ct = default) =>
            throw new NotImplementedException();
        public Task<IReadOnlyList<SpaServiceProgressLine>> ListServiceLinesAsync(Guid id, CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<SpaServiceProgressLine>>(
                id == appointmentId ? [new SpaServiceProgressLine(BathId, true)] : []);
        public Task<bool> AreAllServicesDoneAsync(Guid id, CancellationToken ct = default) =>
            Task.FromResult(true);
        public void AddPayment(Payment payment) => throw new NotImplementedException();
    }

    private sealed class FakePaymentGateway : IPaymentGateway
    {
        public PaymentGateway Gateway => PaymentGateway.VNPAY;
        public PaymentGatewayCallback NextCallback { get; set; } = new(true, "txn", 0m, true);

        public string CreatePaymentUrl(PaymentGatewayRequest request) => $"https://sandbox.vnpayment.vn/pay?txnRef={request.TxnRef}&amount={(long)(request.Amount * 100m)}";
        public PaymentGatewayCallback VerifyCallback(IReadOnlyDictionary<string, string> parameters) => NextCallback;
    }

    // --- BR-22: Trả sớm không phát sinh phí phạt, giữ nguyên tiền lưu trú ---

    [Fact]
    public async Task CheckOutHotelAsync_WhenEarlyCheckOut_CompletesWithoutLateFeeAndKeepsStayAmount()
    {
        var stay = new HotelAppointment
        {
            AppointmentId = Guid.NewGuid(),
            PetId = Guid.NewGuid(),
            Status = AppointmentStatus.InStay,
            SizeGroup = SizeGroup.Small,
            PlannedCheckIn = DateTimeOffset.UtcNow.AddDays(-2),
            PlannedCheckOut = DateTimeOffset.UtcNow.AddHours(2),
            ActualCheckOut = DateTimeOffset.UtcNow,
        };
        var stayPayment = new Payment
        {
            PaymentId = Guid.NewGuid(),
            AppointmentId = stay.AppointmentId,
            Kind = PaymentKind.Stay,
            Amount = 500_000m,
        };
        stayPayment.MarkPaid(AppointmentStatus.Confirmed, PaymentMethod.Cash, 500_000m, Guid.NewGuid());
        var payments = new InMemoryPaymentRepository();
        payments.Add(stayPayment);

        var sut = new CheckOutService(
            new FakeHotelAssignmentRepository(stay),
            payments,
            new FakePaymentAmountRepository(Species.Dog, SizeGroup.Small, AppointmentStatus.InStay),
            new NoOpConcurrencyGuard(),
            TestNotifier.Create());

        var result = await sut.CheckOutHotelAsync(stay.AppointmentId);

        Assert.Equal(AppointmentStatus.Completed, result.Status);
        Assert.Null(result.LateFee);
        Assert.Single(payments.Items);
        Assert.Equal(500_000m, stayPayment.Amount);
    }

    // --- BR-23(a) + BR-11 + FR-PAY-01: Spa giảm cân xuống nhóm nhỏ hơn -> hoàn tất tính theo giá nhóm mới ---

    [Fact]
    public async Task SpaWeightCheckThenComplete_WhenPriceDecreased_CreatesSpaPaymentWithDecreasedGroupPrice()
    {
        var pet = new Pet { PetId = Guid.NewGuid(), Species = Species.Dog, WeightKg = 26m, HeightCm = 40m, SizeGroup = SizeGroup.Large };
        var appointment = new SpaAppointment
        {
            AppointmentId = Guid.NewGuid(),
            PetId = pet.PetId,
            Status = AppointmentStatus.Confirmed,
            SizeGroup = SizeGroup.Large,
        };

        var payments = new InMemoryPaymentRepository();
        var paymentAmounts = new FakePaymentAmountRepository(Species.Dog, SizeGroup.Large, AppointmentStatus.Confirmed);
        var notifier = TestNotifier.Create();
        var guard = new NoOpConcurrencyGuard();

        var weightCheck = new WeightCheckService(
            new FakePetRepository(pet),
            paymentAmounts,
            new FakeBookingRepository(),
            new FakeHotelAssignmentRepository(new HotelAppointment()),
            new FakeHotelCatalogRepository(),
            new InMemoryCostConfirmationRepository(),
            new FakeTimeZoneProvider(),
            guard,
            payments,
            notifier);

        var outcome = await weightCheck.RecordForSpaAsync(appointment, 18m);

        Assert.Equal(WeightCheckResult.PRICE_DECREASED, outcome.Result);
        Assert.Equal(SizeGroup.Medium, outcome.NewSizeGroup);
        Assert.Equal(300_000m, outcome.OldAmount);
        Assert.Equal(200_000m, outcome.NewAmount);
        Assert.Equal(SizeGroup.Medium, appointment.SizeGroup);

        // Chuyển sang hoàn tất lịch spa: paymentAmounts đọc theo SizeGroup mới của appointment.
        appointment.Receive();
        appointment.Start();
        paymentAmounts.CurrentGroup = appointment.SizeGroup;
        paymentAmounts.CurrentStatus = AppointmentStatus.Completed;

        var photoRepo = new FakePhotoRepository(appointment.AppointmentId);
        var photoService = new AppointmentPhotoService(
            new FakeQueryRepository(),
            photoRepo,
            new FakePhotoStorage(),
            new FakeStaffRoleReader(StaffRole.SpaStaff),
            guard);

        var progressService = new SpaProgressService(
            new FakeAssignmentRepository(appointment),
            new FakeQueryRepository(),
            new FakeStaffRoleReader(StaffRole.SpaStaff),
            photoService,
            photoRepo,
            new FakeSpaProgressRepository(appointment.AppointmentId),
            new FakeAppointmentChangeRepository(appointment),
            paymentAmounts,
            payments,
            guard,
            notifier);

        var completedStatus = await progressService.CompleteAsync(new CurrentUser(StaffUserId, UserRole.Staff), appointment.AppointmentId);

        Assert.Equal(AppointmentStatus.Completed, completedStatus);
        var spaPayment = Assert.Single(payments.Items);
        Assert.Equal(PaymentKind.Spa, spaPayment.Kind);
        Assert.Equal(200_000m, spaPayment.Amount);
    }

    // --- BR-23(b) + FR-PAY-01: Spa tăng cân trong ngưỡng dung sai -> giữ nguyên giá nhóm ban đầu ---

    [Fact]
    public async Task SpaWeightCheckThenComplete_WhenWithinTolerance_CreatesSpaPaymentWithOriginalGroupPrice()
    {
        var pet = new Pet { PetId = Guid.NewGuid(), Species = Species.Dog, WeightKg = 9.5m, HeightCm = 30m, SizeGroup = SizeGroup.Small };
        var appointment = new SpaAppointment
        {
            AppointmentId = Guid.NewGuid(),
            PetId = pet.PetId,
            Status = AppointmentStatus.Confirmed,
            SizeGroup = SizeGroup.Small,
        };

        var payments = new InMemoryPaymentRepository();
        var paymentAmounts = new FakePaymentAmountRepository(Species.Dog, SizeGroup.Small, AppointmentStatus.Confirmed);
        var notifier = TestNotifier.Create();
        var guard = new NoOpConcurrencyGuard();

        var weightCheck = new WeightCheckService(
            new FakePetRepository(pet),
            paymentAmounts,
            new FakeBookingRepository(),
            new FakeHotelAssignmentRepository(new HotelAppointment()),
            new FakeHotelCatalogRepository(),
            new InMemoryCostConfirmationRepository(),
            new FakeTimeZoneProvider(),
            guard,
            payments,
            notifier);

        var outcome = await weightCheck.RecordForSpaAsync(appointment, 10.2m);

        Assert.Equal(WeightCheckResult.OK, outcome.Result);
        Assert.Equal(SizeGroup.Small, appointment.SizeGroup);
        Assert.Equal(SizeGroup.Medium, pet.SizeGroup);

        appointment.Receive();
        appointment.Start();
        paymentAmounts.CurrentGroup = appointment.SizeGroup;
        paymentAmounts.CurrentStatus = AppointmentStatus.Completed;

        var photoRepo = new FakePhotoRepository(appointment.AppointmentId);
        var photoService = new AppointmentPhotoService(
            new FakeQueryRepository(),
            photoRepo,
            new FakePhotoStorage(),
            new FakeStaffRoleReader(StaffRole.SpaStaff),
            guard);

        var progressService = new SpaProgressService(
            new FakeAssignmentRepository(appointment),
            new FakeQueryRepository(),
            new FakeStaffRoleReader(StaffRole.SpaStaff),
            photoService,
            photoRepo,
            new FakeSpaProgressRepository(appointment.AppointmentId),
            new FakeAppointmentChangeRepository(appointment),
            paymentAmounts,
            payments,
            guard,
            notifier);

        await progressService.CompleteAsync(new CurrentUser(StaffUserId, UserRole.Staff), appointment.AppointmentId);

        var spaPayment = Assert.Single(payments.Items);
        Assert.Equal(120_000m, spaPayment.Amount);
    }

    // --- BR-23(c) + BR-17: Hotel vượt ngưỡng -> chờ xác nhận chặn thu tiền -> xác nhận cập nhật số tiền -> thu thiếu bị từ chối ---

    [Fact]
    public async Task HotelWeightIncrease_BlocksPaymentWhilePending_UpdatesAmountOnAccept_AndRejectsOldAmount()
    {
        var pet = new Pet { PetId = Guid.NewGuid(), Species = Species.Dog, WeightKg = 8m, HeightCm = 30m, SizeGroup = SizeGroup.Small };
        var cage = new Cage { CageId = Guid.NewGuid(), Species = Species.Dog, SizeGroup = SizeGroup.Small, IsActive = true };
        var stay = new HotelAppointment
        {
            AppointmentId = Guid.NewGuid(),
            PetId = pet.PetId,
            Status = AppointmentStatus.Confirmed,
            SizeGroup = SizeGroup.Small,
            CageId = cage.CageId,
            PlannedCheckIn = new DateTimeOffset(2026, 12, 1, 9, 0, 0, TimeSpan.FromHours(7)),
            PlannedCheckOut = new DateTimeOffset(2026, 12, 2, 9, 0, 0, TimeSpan.FromHours(7)),
        };

        var stayPayment = new Payment
        {
            PaymentId = Guid.NewGuid(),
            AppointmentId = stay.AppointmentId,
            Kind = PaymentKind.Stay,
            Amount = 250_000m,
        };
        var payments = new InMemoryPaymentRepository();
        payments.Add(stayPayment);
        payments.AppointmentStatuses[stay.AppointmentId] = AppointmentStatus.Confirmed;

        var confirmations = new InMemoryCostConfirmationRepository();
        var guard = new NoOpConcurrencyGuard();
        var notifier = TestNotifier.Create();

        var weightCheck = new WeightCheckService(
            new FakePetRepository(pet),
            new FakePaymentAmountRepository(Species.Dog, SizeGroup.Small, AppointmentStatus.Confirmed),
            new FakeBookingRepository(),
            new FakeHotelAssignmentRepository(stay, cage),
            new FakeHotelCatalogRepository(),
            confirmations,
            new FakeTimeZoneProvider(),
            guard,
            payments,
            notifier);

        var checkOutcome = await weightCheck.CheckHotelAsync(stay.AppointmentId, 15m);

        Assert.Equal(WeightCheckResult.NEEDS_CONFIRMATION, checkOutcome.Result);
        Assert.Equal(250_000m, checkOutcome.OldAmount);
        Assert.Equal(350_000m, checkOutcome.NewAmount);

        var queryService = new AppointmentQueryService(
            new FakeQueryRepository(),
            null!,
            null!,
            new FakeStaffRoleReader(StaffRole.Receptionist));
        var paymentService = new PaymentService(
            payments,
            confirmations,
            guard,
            queryService,
            new FakePaymentGateway(),
            notifier);

        var receptionist = new CurrentUser(Guid.NewGuid(), UserRole.Staff);

        var pendingEx = await Assert.ThrowsAsync<BusinessException>(() =>
            paymentService.RecordCounterAsync(receptionist, stayPayment.PaymentId, PaymentMethod.Cash, 350_000m));
        Assert.Equal(ErrorCodes.CostConfirmationPending, pendingEx.Code);

        var costService = new CostConfirmationService(
            new FakeAppointmentChangeRepository(stay),
            confirmations,
            new FakePetRepository(pet),
            new FakeHotelAssignmentRepository(stay, cage),
            guard,
            new FakeStaffRoleReader(StaffRole.Receptionist),
            payments,
            notifier);

        var confirmResult = await costService.RespondAsync(
            new CurrentUser(CustomerUserId, UserRole.Customer), stay.AppointmentId, accept: true);

        Assert.Equal(AppointmentStatus.Confirmed, confirmResult.Status);
        Assert.Equal(350_000m, stayPayment.Amount);

        var shortEx = await Assert.ThrowsAsync<BusinessException>(() =>
            paymentService.RecordCounterAsync(receptionist, stayPayment.PaymentId, PaymentMethod.Cash, 250_000m));
        Assert.Equal(ErrorCodes.AmountMismatch, shortEx.Code);
        Assert.Equal(PaymentStatus.Unpaid, stayPayment.Status);

        var finalStatus = await paymentService.RecordCounterAsync(
            receptionist, stayPayment.PaymentId, PaymentMethod.Cash, 350_000m);
        Assert.Equal(PaymentStatus.Paid, finalStatus);
        Assert.Equal(350_000m, stayPayment.ReceivedAmount);
    }

    // --- BR-17: Callback cổng thanh toán trả số tiền lớn hơn số tiền phải trả cũng bị từ chối ---

    [Fact]
    public async Task HandleGatewayCallbackAsync_WhenCallbackAmountExceedsPaymentAmount_ReturnsAmountMismatchAndKeepsUnpaid()
    {
        var appointmentId = Guid.NewGuid();
        var payment = new Payment
        {
            PaymentId = Guid.NewGuid(),
            AppointmentId = appointmentId,
            Kind = PaymentKind.Spa,
            Amount = 270_000m,
        };
        var payments = new InMemoryPaymentRepository();
        payments.Add(payment);
        payments.AppointmentStatuses[appointmentId] = AppointmentStatus.Completed;
        await payments.AddTransactionAsync(new PaymentTransaction
        {
            TxnId = Guid.NewGuid(),
            PaymentId = payment.PaymentId,
            Gateway = PaymentGateway.VNPAY,
            TxnRef = "txn-overpay",
            RequestedAmount = 270_000m,
            CreatedAt = DateTimeOffset.UtcNow,
        });

        var gateway = new FakePaymentGateway
        {
            NextCallback = new PaymentGatewayCallback(true, "txn-overpay", 280_000m, true),
        };

        var sut = new PaymentService(
            payments,
            new InMemoryCostConfirmationRepository(),
            new NoOpConcurrencyGuard(),
            new AppointmentQueryService(new FakeQueryRepository(), null!, null!, new FakeStaffRoleReader(StaffRole.Receptionist)),
            gateway,
            TestNotifier.Create());

        var result = await sut.HandleGatewayCallbackAsync(new Dictionary<string, string>());

        Assert.Equal(GatewayCallbackOutcome.AmountMismatch, result.Outcome);
        Assert.Equal(PaymentStatus.Unpaid, payment.Status);
    }
}
