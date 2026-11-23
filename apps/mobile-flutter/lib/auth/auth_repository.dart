import '../core/api_client.dart';

class AuthUser {
  const AuthUser({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
  });

  final String id;
  final String email;
  final String fullName;
  final String role;

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    return AuthUser(
      id: json['id'] as String? ?? '',
      email: json['email'] as String? ?? '',
      fullName: json['fullName'] as String? ?? '',
      role: json['role'] as String? ?? '',
    );
  }
}

class AuthSession {
  const AuthSession({
    required this.user,
    required this.accessToken,
    this.refreshToken,
  });

  final AuthUser user;
  final String accessToken;
  final String? refreshToken;
}

const String _refreshCookie = 'refresh_token';

String? extractRefreshToken(String? cookieHeader) {
  if (cookieHeader == null || cookieHeader.isEmpty) {
    return null;
  }
  final values = cookieHeader
      .split(RegExp(r'[,;]'))
      .map((part) => part.trim())
      .where((part) => part.startsWith('$_refreshCookie='));
  if (values.isEmpty) {
    return null;
  }
  return Uri.decodeComponent(values.last.substring(_refreshCookie.length + 1));
}

class AuthRepository {
  AuthRepository({required ApiClient api}) : _api = api;

  final ApiClient _api;

  Future<AuthSession> login(String email, String password) async {
    final response = await _api.request(
      target: ApiTarget.node,
      method: 'POST',
      path: '/api/auth/login',
      body: <String, String>{'email': email, 'password': password},
    );
    final data = _api.decodeMap(response);
    final user = data['user'];
    final token = data['accessToken'] as String?;
    if (user is! Map<String, dynamic> || token == null || token.isEmpty) {
      throw const ApiException(
        code: 'INVALID_RESPONSE',
        message: 'Login response is missing the user or access token',
        statusCode: 200,
      );
    }
    return AuthSession(
      user: AuthUser.fromJson(user),
      accessToken: token,
      refreshToken: extractRefreshToken(response.headers['set-cookie']),
    );
  }
}
