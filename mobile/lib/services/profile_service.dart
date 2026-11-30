import '../core/api/api_client.dart';

// Calls /api/users/me (both roles)
class ProfileService {
  Future<Map<String, dynamic>> getMyProfile() async {
    final data = await ApiClient.get('/users/me');
    return Map<String, dynamic>.from(data);
  }

  // Each save returns the updated profile
  Future<Map<String, dynamic>> updateProfile(Map<String, dynamic> body) async {
    return Map<String, dynamic>.from(await ApiClient.put('/users/me', body: body));
  }

  Future<Map<String, dynamic>> updatePreferences(Map<String, dynamic> body) async {
    return Map<String, dynamic>.from(await ApiClient.put('/users/me/preferences', body: body));
  }

  Future<Map<String, dynamic>> updateRoommateProfile(Map<String, dynamic> body) async {
    return Map<String, dynamic>.from(await ApiClient.put('/users/me/roommate-profile', body: body));
  }

  // The server answers with a new token: the old one stops working after a password change
  Future<void> changePassword(String currentPassword, String newPassword) async {
    final data = await ApiClient.put('/users/me/password', body: {'currentPassword': currentPassword, 'newPassword': newPassword});
    final token = data is Map ? data['token']?.toString() : null;
    if (token != null) await ApiClient.replaceToken(token);
  }
}
