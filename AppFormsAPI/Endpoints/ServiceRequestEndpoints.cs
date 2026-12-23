using AppFormsAPI.Models;
using AppFormsAPI.Services;

public static class ServiceRequestEndpoints
{
    public static void MapServiceRequestEndpoints(this WebApplication app)
    {
        // GET: Retrieve recent service requests
        app.MapGet("/api/service-requests",
            async (ServiceRequestService service) =>
        {
            var requests = await service.GetAllRequestsAsync();

            return Results.Ok(requests);
        });


        // GET: Retrieve one service request by ID
        app.MapGet("/api/service-requests/{id:long}",
            async (long id, ServiceRequestService service) =>
        {
            var request = await service.GetRequestByIdAsync(id);

            if (request == null)
            {
                return Results.NotFound(new
                {
                    message = $"Service request with ID {id} was not found."
                });
            }

            return Results.Ok(request);
        });


        // POST: Create a new service request
        app.MapPost("/api/service-requests",
            async (CreateServiceRequest request, ServiceRequestService service) =>
        {
            // Validate required fields
            if (string.IsNullOrWhiteSpace(request.RequestTitle) ||
                request.RequestTitle.Length > 200)
            {
                return Results.BadRequest(new
                {
                    message = "Title is required and must not exceed 200 characters."
                });
            }

            if (string.IsNullOrWhiteSpace(request.RequestDescription) ||
                request.RequestDescription.Length > 2000)
            {
                return Results.BadRequest(new
                {
                    message = "Description is required and must not exceed 2000 characters."
                });
            }

            if (request.CategoryId <= 0)
            {
                return Results.BadRequest(new
                {
                    message = "Select a valid category."
                });
            }

            if (request.AssetTag?.Length > 50)
            {
                return Results.BadRequest(new
                {
                    message = "Asset tag must not exceed 50 characters."
                });
            }

            if (request.CategoryId == 3 &&
                string.IsNullOrWhiteSpace(request.AssetTag))
            {
                return Results.BadRequest(new
                {
                    message = "Asset tag is required for Hardware requests."
                });
            }

            var validImpacts = new[] { "individual", "team", "work" };
            var validUrgencies = new[] { "routine", "soon", "immediate" };

            if (!validImpacts.Contains(request.Impact?.ToLowerInvariant()) ||
                !validUrgencies.Contains(request.Urgency?.ToLowerInvariant()))
            {
                return Results.BadRequest(new
                {
                    message = "Invalid impact or urgency value."
                });
            }

            // Calculate priority on the server
            var impact = request.Impact!.ToLowerInvariant();
            var urgency = request.Urgency!.ToLowerInvariant();

            string priority;

            if (impact == "work")
                priority = "HIGH";
            else if (impact == "team")
                priority = urgency == "routine" ? "NORMAL" : "HIGH";
            else
                priority = urgency == "routine" ? "LOW"
                         : urgency == "soon" ? "NORMAL"
                         : "HIGH";

            // Create request using the service
            var response = await service.CreateRequestAsync(request, priority);

            if (response == null)
            {
                return Results.BadRequest(new
                {
                    message = "Selected category does not exist or is inactive."
                });
            }

            return Results.Created(
                $"/api/service-requests/{((dynamic)response).requestId}",
                response);
        });
    }
}