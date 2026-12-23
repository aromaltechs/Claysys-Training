//JSON request structure accepted by the POST endpoint

namespace AppFormsAPI.Models;
public record CreateServiceRequest(
    string? RequestTitle,
    string? RequestDescription,
    int CategoryId,
    string? AssetTag,
    string? Impact,
    string? Urgency
);