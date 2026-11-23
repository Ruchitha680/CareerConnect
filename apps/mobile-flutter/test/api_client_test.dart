import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:careerconnect_demo/core/api_client.dart';

void main() {
  group('ApiClient', () {
    test('sends bearer token to the selected service', () async {
      final client = MockClient((request) async {
        expect(request.method, 'GET');
        expect(request.url.toString(), 'http://java.test/api/jobs?query=react');
        expect(request.headers['Authorization'], 'Bearer token-123');
        return http.Response('{"content":[]}', 200);
      });
      final api = ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      );

      final response = await api.request(
        target: ApiTarget.java,
        method: 'GET',
        path: '/api/jobs?query=react',
        accessToken: 'token-123',
      );

      expect(response.statusCode, 200);
    });

    test('maps the shared backend error shape', () async {
      final client = MockClient(
        (_) async => http.Response(
          '{"error":{"code":"FORBIDDEN","message":"No access"}}',
          403,
        ),
      );
      final api = ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      );

      expect(
        api.request(
          target: ApiTarget.node,
          method: 'GET',
          path: '/api/auth/me',
        ),
        throwsA(
          isA<ApiException>()
              .having((error) => error.code, 'code', 'FORBIDDEN')
              .having((error) => error.message, 'message', 'No access')
              .having((error) => error.statusCode, 'statusCode', 403),
        ),
      );
    });

    test('falls back when error body is not JSON', () async {
      final client = MockClient((_) async => http.Response('oops', 500));
      final api = ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      );

      expect(
        api.request(
          target: ApiTarget.node,
          method: 'GET',
          path: '/api/auth/me',
        ),
        throwsA(
          isA<ApiException>().having(
            (error) => error.message,
            'message',
            'Request failed with status 500',
          ),
        ),
      );
    });

    test('decodes JSON objects and lists', () async {
      final client = MockClient((request) async {
        if (request.url.path.endsWith('list')) {
          return http.Response('[1,2]', 200);
        }
        return http.Response('{"ok":true}', 200);
      });
      final api = ApiClient(
        apiBaseUrl: 'http://node.test',
        javaBaseUrl: 'http://java.test',
        client: client,
      );

      final mapResponse = await api.request(
        target: ApiTarget.node,
        method: 'GET',
        path: '/map',
      );
      final listResponse = await api.request(
        target: ApiTarget.node,
        method: 'GET',
        path: '/list',
      );

      expect(api.decodeMap(mapResponse)['ok'], isTrue);
      expect(api.decodeList(listResponse), <dynamic>[1, 2]);
      expect(api.decodeMap(http.Response('', 204)), isEmpty);
    });
  });
}
