import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'api_config.dart';

// The error every screen shows. Services throw it, screens catch it.
class ApiException implements Exception {
  // The text when the server did not answer at all (no internet, or the server is off)
  static const noConnectionMessage = "Check your Wi-Fi or mobile data, then try again.";

  final String message;
  final Map<String, String> fieldErrors; // { 'email': 'Enter a valid email' }
  final String? code; // for example EMAIL_NOT_VERIFIED
  final int? statusCode;
  ApiException(this.message, {this.fieldErrors = const {}, this.code, this.statusCode});

  @override
  String toString() => message;
}

// One Dio for the whole app
class ApiClient {
  static const _tokenKey = 'token';
  static const _storage = FlutterSecureStorage();

  // Called when the server says 401. AuthProvider sets it, so the router goes to Login.
  static void Function()? onUnauthorized;

  static final Dio dio = _createDio();

  static Dio _createDio() {
    final client = Dio(BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 20),
    ));

    client.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await getToken();
        if (token != null) options.headers['Authorization'] = 'Bearer $token';
        options.headers['X-Client'] = 'mobile'; // tells the server to answer in the mobile shape
        handler.next(options);
      },
      onError: (error, handler) async {
        // 401 on the login call itself just means a wrong password
        final isLogin = error.requestOptions.path.endsWith('/auth/login');
        if (error.response?.statusCode == 401 && !isLogin) {
          await clearToken();
          onUnauthorized?.call();
        }
        handler.next(error);
      },
    ));
    return client;
  }

  // The token of this run. With "Keep me logged in" off it lives only here, not on the phone.
  static String? _memoryToken;

  static Future<String?> getToken() async => _memoryToken ?? await _storage.read(key: _tokenKey);

  static Future<void> saveToken(String token, {bool keepLoggedIn = true}) async {
    _memoryToken = token;
    if (keepLoggedIn) {
      await _storage.write(key: _tokenKey, value: token);
    } else {
      await _storage.delete(key: _tokenKey);
    }
  }

  // A new token from the server (after a password change). Keeps the same way of saving as before.
  static Future<void> replaceToken(String token) async {
    final isSaved = await _storage.read(key: _tokenKey) != null;
    await saveToken(token, keepLoggedIn: isSaved);
  }

  static Future<void> clearToken() async {
    _memoryToken = null;
    await _storage.delete(key: _tokenKey);
  }

  // The server answers { success, data, message }. This returns "data" or throws ApiException.
  static Future<dynamic> request(
    String method,
    String path, {
    Map<String, dynamic>? query,
    dynamic body,
    ProgressCallback? onSendProgress,
  }) async {
    try {
      final response = await dio.request(
        path,
        queryParameters: query,
        data: body,
        options: Options(method: method),
        onSendProgress: onSendProgress,
      );
      return (response.data as Map)['data'];
    } on DioException catch (error) {
      throw _toApiException(error);
    }
  }

  static Future<dynamic> get(String path, {Map<String, dynamic>? query}) => request('GET', path, query: query);
  static Future<dynamic> post(String path, {dynamic body}) => request('POST', path, body: body);
  static Future<dynamic> put(String path, {dynamic body}) => request('PUT', path, body: body);
  static Future<dynamic> patch(String path, {dynamic body}) => request('PATCH', path, body: body);
  static Future<dynamic> delete(String path) => request('DELETE', path);

  // Sends files (FormData). onProgress gets (bytes sent, total bytes).
  static Future<dynamic> upload(String path, FormData form, {ProgressCallback? onProgress}) =>
      request('POST', path, body: form, onSendProgress: onProgress);

  static ApiException _toApiException(DioException error) {
    final data = error.response?.data;
    if (data is Map && data['message'] != null) {
      final errors = <String, String>{};
      if (data['errors'] is Map) {
        (data['errors'] as Map).forEach((key, value) => errors[key.toString()] = value.toString());
      }
      return ApiException(
        data['message'].toString(),
        fieldErrors: errors,
        code: data['code']?.toString(),
        statusCode: error.response?.statusCode,
      );
    }
    // No answer from the server at all: no internet or the server is off
    return ApiException(ApiException.noConnectionMessage);
  }
}
