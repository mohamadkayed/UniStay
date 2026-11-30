import '../core/api/api_client.dart';
import '../models/cost_result.dart';

// Calls /api/cost/*. The server does all the maths, the app only sends the values.
class CostService {
  // costs: [{ 'name': 'Generator', 'amount': 50 }]. transportCost is sent only when the student typed it.
  Future<CostResult> calculate({
    required double rent,
    required List<Map<String, dynamic>> costs,
    String? transportMode,
    double? distanceKm,
    double? transportCost,
    double? deposit,
    int? leaseMonths,
  }) async {
    final data = await ApiClient.post('/cost/calculate', body: {
      'rent': rent,
      'costs': costs,
      'transportMode': ?transportMode,
      'distanceKm': ?distanceKm,
      'transportCost': ?transportCost,
      'deposit': ?deposit,
      'leaseMonths': ?leaseMonths,
    });
    return CostResult.fromJson(Map<String, dynamic>.from(data));
  }

  Future<void> saveEstimate({
    required String listingId,
    required double rent,
    required List<Map<String, dynamic>> costs,
    required String transportMode,
    required double transportCost,
  }) async {
    await ApiClient.post('/cost/estimates', body: {
      'listingId': listingId,
      'rent': rent,
      'costs': costs,
      'transportMode': transportMode,
      'transportCost': transportCost,
    });
  }
}
