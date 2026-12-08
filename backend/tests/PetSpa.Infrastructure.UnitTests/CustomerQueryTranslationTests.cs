using Microsoft.EntityFrameworkCore;
using PetSpa.Application.Ports;
using PetSpa.Domain.Enums;
using PetSpa.Infrastructure.Persistence;
using PetSpa.Infrastructure.Persistence.Repositories;
using Xunit;

namespace PetSpa.Infrastructure.UnitTests;

public class CustomerQueryTranslationTests
{
    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql("Host=localhost;Database=dummy")
            .Options;
        return new AppDbContext(options);
    }

    [Theory]
    [InlineData(CustomerSort.CreatedAtDesc)]
    [InlineData(CustomerSort.NameAsc)]
    [InlineData(CustomerSort.LastAppointmentDesc)]
    public void ManagerCustomerListQuery_AllSortModesAndFilters_TranslateToSql(CustomerSort sort)
    {
        using var db = CreateDbContext();
        var filter = new CustomerListFilter(
            "anh %_",
            CustomerAccountStatus.Locked,
            true,
            sort,
            1,
            20);

        var query = AccountRepository.BuildManagerCustomerQuery(db, filter);
        var sql = query.ToQueryString();

        Assert.NotNull(sql);
        Assert.Contains("unaccent", sql);
        Assert.Contains("ILIKE", sql);
        Assert.Contains("SlotStart", sql);
        Assert.Contains("PlannedCheckIn", sql);
    }

    [Fact]
    public void RecentAppointmentsQuery_TranslatesToSql()
    {
        using var db = CreateDbContext();
        var query = AccountRepository.BuildRecentAppointmentsQuery(db, Guid.NewGuid()).Take(10);
        var sql = query.ToQueryString();

        Assert.NotNull(sql);
        Assert.Contains("SlotStart", sql);
        Assert.Contains("SlotEnd", sql);
        Assert.Contains("PlannedCheckIn", sql);
        Assert.Contains("PlannedCheckOut", sql);
    }

    [Fact]
    public void CustomerStatsTotalPaidAndPetsQueries_TranslateToSql()
    {
        using var db = CreateDbContext();
        var customerId = Guid.NewGuid();

        var statsSql = AccountRepository.BuildCustomerStatsQuery(db, customerId).ToQueryString();
        var totalPaidSql = AccountRepository.BuildCustomerTotalPaidQuery(db, customerId).ToQueryString();
        var petsSql = AccountRepository.BuildCustomerPetsQuery(db, customerId).ToQueryString();

        Assert.Contains("Appointment", statsSql);
        Assert.Contains("Paid", totalPaidSql);
        Assert.Contains("Pet", petsSql);
    }

    [Fact]
    public void UpcomingAppointmentsQuery_TranslatesToSql()
    {
        using var db = CreateDbContext();
        var sql = AccountRepository.BuildUpcomingAppointmentsQuery(db, Guid.NewGuid()).ToQueryString();

        Assert.Contains("Appointment", sql);
        Assert.Contains("'Pending'", sql);
        Assert.Contains("'Confirmed'", sql);
        Assert.Contains("'Received'", sql);
        Assert.Contains("'InProgress'", sql);
        Assert.Contains("'InStay'", sql);
        Assert.DoesNotContain("'Completed'", sql);
        Assert.DoesNotContain("'Cancelled'", sql);
    }
}
