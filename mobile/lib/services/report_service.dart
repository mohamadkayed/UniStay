import '../core/api/api_client.dart';

// POST /api/reports. targetType is 'dorm' or 'user'.
class ReportService {
  Future<void> send({required String targetType, required String targetId, required String reason, String? details}) async {
    await ApiClient.post('/reports', body: {'targetType': targetType, 'targetId': targetId, 'reason': reason, 'details': details});
  }
}
