import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:careerconnect_demo/auth/auth_repository.dart';
import 'package:careerconnect_demo/core/api_client.dart';

void main() {
  test('extractRefreshToken reads and decodes the refresh cookie', () {
    const cookie =
        'other=value; refresh_token=a%2Fb; Path=/api/auth; HttpOnly';
    expect(extractRefreshToken(cookie), 'a/b');
    expect(extractRefreshToken('theme=dark'), isNull);
    expect(extractRefreshToken(null), isNull);
  });

  test('login posts credentials and builds a session', () async {
    final client = MockClient((request) async {
      expect(request.method, 'POST');
      expect(request.url.toString(), 'http://node.test/api/auth/login');
      expect(jsonDecode(request.body), <String, String>{
        'email': 'seeker@example.com',
        'password': 'password123',
      });
      return http.Response(
        jsonEncode(<String, dynamic>{
          'accessToken': 'access-1',
          'user': <String, dynamic>{
            'id': 'user-1',
            'email': 'seeker@example.com',
            'fullName': 'A Seeker',
            'role': 'JOB_SEEKER',
          },
        }),
        200,
        headers: <String, String>{
          'set-cookie': 'refresh_token=refresh%2F1; Path=/api/auth; HttpOnly',
        },
      );
    });
    final repository = AuthRepository(
      api: ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      ),
    );

    final session = await repository.login('seeker@example.com', 'password123');

    expect(session.accessToken, 'access-1');
    expect(session.refreshToken, 'refresh/1');
    expect(session.user.id, 'user-1');
    expect(session.user.role, 'JOB_SEEKER');
  });

  test('login rejects a response without an access token', () async {
    final client = MockClient(
      (_) async => http.Response(
        '{"user":{"id":"user-1"}}',
        200,
        headers: <String, String>{'content-type': 'application/json'},
      ),
    );
    final repository = AuthRepository(
      api: ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      ),
    );

    expect(
      repository.login('seeker@example.com', 'password123'),
      throwsA(
        isA<ApiException>().having(
          (error) => error.code,
          'code',
          'INVALID_RESPONSE',
        ),
      ),
    );
  });
}
