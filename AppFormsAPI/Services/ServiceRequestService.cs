using Microsoft.Data.SqlClient;
using System.Data;
using AppFormsAPI.Models;

namespace AppFormsAPI.Services;

public class ServiceRequestService
{
    private readonly string _connectionString;

    // Constructor
    public ServiceRequestService(IConfiguration configuration)
    {
        _connectionString = configuration.GetConnectionString("ClaysysDb")
            ?? throw new InvalidOperationException(
                "Database connection string not found.");
    }

    // Retrieves the latest 50 service requests from SQL Server
    public async Task<List<object>> GetAllRequestsAsync()
    {
        var requests = new List<object>();

        using var connection = new SqlConnection(_connectionString);
        await connection.OpenAsync();

        var sql = @"
            SELECT TOP (50)
                sr.RequestId,
                sr.RequestTitle,
                sr.CategoryId,
                rc.CategoryName,
                sr.AssetTag,
                sr.PriorityCode,
                sr.StatusCode,
                sr.CreatedUtc
            FROM ServiceRequest sr
            INNER JOIN RequestCategory rc
                ON sr.CategoryId = rc.CategoryId
            ORDER BY sr.RequestId DESC";

        using var command = new SqlCommand(sql, connection);
        using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            requests.Add(new
            {
                requestId = reader.GetInt64(0),
                requestTitle = reader.GetString(1),
                categoryId = reader.GetInt32(2),
                categoryName = reader.GetString(3),
                assetTag = reader.IsDBNull(4) ? null : reader.GetString(4),
                priority = reader.GetString(5),
                status = reader.GetString(6),
                createdUtc = reader.GetDateTime(7)
            });
        }

        return requests;
    }

    public async Task<object?> GetRequestByIdAsync(long id)
{
    using var connection = new SqlConnection(_connectionString);
    await connection.OpenAsync();

    var sql = @"
        SELECT
            sr.RequestId,
            sr.RequestTitle,
            sr.RequestDescription,
            sr.CategoryId,
            rc.CategoryName,
            sr.AssetTag,
            sr.PriorityCode,
            sr.StatusCode,
            sr.CreatedUtc
        FROM ServiceRequest sr
        INNER JOIN RequestCategory rc
            ON sr.CategoryId = rc.CategoryId
        WHERE sr.RequestId = @RequestId";

    using var command = new SqlCommand(sql, connection);

    command.Parameters.Add("@RequestId", SqlDbType.BigInt).Value = id;

    using var reader = await command.ExecuteReaderAsync();

    if (!await reader.ReadAsync())
    {
        return null;
    }

    var request = new
    {
        requestId = reader.GetInt64(0),
        requestTitle = reader.GetString(1),
        requestDescription = reader.GetString(2),
        categoryId = reader.GetInt32(3),
        categoryName = reader.GetString(4),
        assetTag = reader.IsDBNull(5) ? null : reader.GetString(5),
        priority = reader.GetString(6),
        status = reader.GetString(7),
        createdUtc = reader.GetDateTime(8)
    };

    return request;
}

public async Task<object?> CreateRequestAsync(
    CreateServiceRequest request,
    string priority)
{
    using var connection = new SqlConnection(_connectionString);
    await connection.OpenAsync();

    // Check whether the selected category exists
    using var categoryCommand = new SqlCommand(
        @"SELECT COUNT(1)
          FROM RequestCategory
          WHERE CategoryId = @CategoryId AND IsActive = 1",
        connection);

    categoryCommand.Parameters.Add("@CategoryId", SqlDbType.Int).Value =
        request.CategoryId;

    var categoryExists =
        Convert.ToInt32(await categoryCommand.ExecuteScalarAsync());

    if (categoryExists == 0)
    {
        return null;
    }

    // Insert request into SQL Server
    var sql = @"
        INSERT INTO ServiceRequest
        (
            RequestTitle,
            RequestDescription,
            CategoryId,
            AssetTag,
            PriorityCode,
            StatusCode,
            RequesterUserId
        )
        OUTPUT INSERTED.RequestId, INSERTED.CreatedUtc
        VALUES
        (
            @RequestTitle,
            @RequestDescription,
            @CategoryId,
            @AssetTag,
            @PriorityCode,
            'SUBMITTED',
            'USER001'
        )";

    using var command = new SqlCommand(sql, connection);

    command.Parameters.Add("@RequestTitle", SqlDbType.NVarChar, 200).Value =
        request.RequestTitle!.Trim();

    command.Parameters.Add("@RequestDescription", SqlDbType.NVarChar, 2000).Value =
        request.RequestDescription!.Trim();

    command.Parameters.Add("@CategoryId", SqlDbType.Int).Value =
        request.CategoryId;

    command.Parameters.Add("@AssetTag", SqlDbType.NVarChar, 50).Value =
        string.IsNullOrWhiteSpace(request.AssetTag)
            ? DBNull.Value
            : request.AssetTag.Trim();

    command.Parameters.Add("@PriorityCode", SqlDbType.VarChar, 20).Value =
        priority;

    using var reader = await command.ExecuteReaderAsync();

    await reader.ReadAsync();

    return new
    {
        requestId = reader.GetInt64(0),
        requestTitle = request.RequestTitle.Trim(),
        priority,
        status = "SUBMITTED",
        createdUtc = reader.GetDateTime(1)
    };
}
}