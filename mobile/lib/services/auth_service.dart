import '../core/api/api_client.dart';
import '../models/user.dart';

// Calls /api/auth/*. Login returns the token and the user.
class AuthService {
  Future<({String token, User user})> login(String email, String password) async {
    final data = await ApiClient.post('/auth/login', body: {'email': email, 'password': password});
    return (token: data['token'].toString(), user: User.fromJson(Map<String, dynamic>.from(data['user'])));
  }

  // The account must be verified by email before the first login
  Future<void> register({
    required String fullName,
    required String email,
    required String phone,
    required String password,
    required String role,
    required String gender,
    String? university,
  }) async {
    await ApiClient.post('/auth/register', body: {
      'university': ?university,
      'fullName': fullName,
      'email': email,
      'phone': phone,
      'password': password,
      'role': role,
      'gender': gender,
    });
  }

  Future<void> resendVerification(String email) async {
    await ApiClient.post('/auth/resend-verification', body: {'email': email});
  }

  Future<void> forgotPassword(String email) async {
    await ApiClient.post('/auth/forgot-password', body: {'email': email});
  }

  Future<User> getMe() async {
    final data = await ApiClient.get('/auth/me');
    return User.fromJson(Map<String, dynamic>.from(data));
  }
}
