import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/api/api_client.dart';
import '../models/user.dart';
import '../services/auth_service.dart';

// Holds who is logged in. The router listens to it (notifyListeners) and redirects.
class AuthProvider extends ChangeNotifier {
  static const _onboardingKey = 'onboarding_seen';

  final AuthService _authService = AuthService();

  User? user;
  bool isReady = false; // false until the saved token was checked on start
  bool hasSeenOnboarding = false;
  bool needsPermissionPrompt = false; // true until the person saw the notification screen once

  bool get isLoggedIn => user != null;
  String? get role => user?.role;

  AuthProvider() {
    // A 401 from any request means the token is no good: forget the user (the router goes to Login)
    ApiClient.onUnauthorized = () {
      user = null;
      notifyListeners();
    };
    _loadSavedSession();
  }

  // The splash screen stays at least 1.5 seconds, so it does not flash
  Future<void> _loadSavedSession() async {
    await Future.wait([_readSavedSession(), Future.delayed(const Duration(milliseconds: 1500))]);
    isReady = true;
    notifyListeners();
  }

  Future<void> _readSavedSession() async {
    final prefs = await SharedPreferences.getInstance();
    hasSeenOnboarding = prefs.getBool(_onboardingKey) ?? false;

    if (await ApiClient.getToken() != null) {
      try {
        user = await _authService.getMe();
        // Admins use the website: a saved admin token is not used here
        if (user?.role == 'admin') await logout();
        await _loadPromptFlag();
      } on ApiException {
        // Server off or token expired: start logged out
        user = null;
      }
    }
  }

  String _promptKey(String userId) => 'notification_prompt_seen_$userId';

  // Called after a login or a saved session: should the notification screen show?
  Future<void> _loadPromptFlag() async {
    final prefs = await SharedPreferences.getInstance();
    needsPermissionPrompt = user != null && !(prefs.getBool(_promptKey(user!.id)) ?? false);
  }

  // The notification screen was answered (turned on or "Not now"): never show it automatically again
  Future<void> markPermissionPromptSeen() async {
    final id = user?.id;
    if (id != null) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_promptKey(id), true);
    }
    needsPermissionPrompt = false;
    notifyListeners();
  }

  Future<void> markOnboardingSeen() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_onboardingKey, true);
    hasSeenOnboarding = true;
    notifyListeners();
  }

  // Throws ApiException when the login fails (the screen shows the message)
  Future<void> login(String email, String password, {bool keepLoggedIn = true}) async {
    final result = await _authService.login(email, password);
    await ApiClient.saveToken(result.token, keepLoggedIn: keepLoggedIn);
    user = result.user;
    await _loadPromptFlag();
    notifyListeners();
  }

  // Creates the account. The user must verify the email before logging in, so nobody is logged in here.
  Future<void> register({
    required String fullName,
    required String email,
    required String phone,
    required String password,
    required String role,
    required String gender,
    String? university,
  }) {
    return _authService.register(
      university: university,
      fullName: fullName,
      email: email,
      phone: phone,
      password: password,
      role: role,
      gender: gender,
    );
  }

  Future<void> resendVerification(String email) => _authService.resendVerification(email);

  Future<void> forgotPassword(String email) => _authService.forgotPassword(email);

  Future<void> logout() async {
    await ApiClient.clearToken();
    user = null;
    needsPermissionPrompt = false;
    notifyListeners();
  }
}
