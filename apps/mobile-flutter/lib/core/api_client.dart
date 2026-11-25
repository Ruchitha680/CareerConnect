import 'dart:convert';

import 'package:http/http.dart' as http;

enum ApiTarget { node, java }

class ApiException implements Exception {
  const ApiException({
    required this.code,
    required this.message,
    required this.statusCode,
  });

  final String code;
  final String message;
  final int statusCode;

  @override
  String toString() => message;
}

class ApiClient {
  ApiClient({
    required String apiBaseUrl,
    required String javaBaseUrl,
    http.Client? client,
  })  : _apiBaseUrl = apiBaseUrl,
        _javaBaseUrl = javaBaseUrl,
        _client = client ?? http.Client();

  final String _apiBaseUrl;
  final String _javaBaseUrl;
  final http.Client _client;

  Future<http.Response> request({
    required ApiTarget target,
    required String method,
    required String path,
    Object? body,
    String? accessToken,
  }) async {
    final base = target == ApiTarget.node ? _apiBaseUrl : _javaBaseUrl;
    final uri = Uri.parse('$base$path');
    final headers = <String, String>{'Accept': 'application/json'};
    if (body != null) {
      headers['Content-Type'] = 'application/json';
    }
    if (accessToken != null && accessToken.isNotEmpty) {
      headers['Authorization'] = 'Bearer $accessToken';
    }

    final request = http.Request(method, uri)..headers.addAll(headers);
    if (body != null) {
      request.body = jsonEncode(body);
    }

    final streamed = await _client.send(request);
    final response = await http.Response.fromStream(streamed);
    if (response.statusCode >= 400) {
      throw _errorFrom(response);
    }
    return response;
  }

  Map<String, dynamic> decodeMap(http.Response response) {
    if (response.body.isEmpty) {
      return <String, dynamic>{};
    }
    final decoded = jsonDecode(response.body);
    if (decoded is! Map<String, dynamic>) {
      throw const ApiException(
        code: 'INVALID_RESPONSE',
        message: 'Unexpected JSON object response',
        statusCode: 200,
      );
    }
    return decoded;
  }

  List<dynamic> decodeList(http.Response response) {
    if (response.body.isEmpty) {
      return <dynamic>[];
    }
    final decoded = jsonDecode(response.body);
    if (decoded is! List<dynamic>) {
      throw const ApiException(
        code: 'INVALID_RESPONSE',
        message: 'Unexpected JSON list response',
        statusCode: 200,
      );
    }
    return decoded;
  }

  void close() => _client.close();

  ApiException _errorFrom(http.Response response) {
    final fallback = ApiException(
      code: 'REQUEST_FAILED',
      message: 'Request failed with status ${response.statusCode}',
      statusCode: response.statusCode,
    );
    try {
      final decoded = jsonDecode(response.body);
      if (decoded is Map<String, dynamic>) {
        final error = decoded['error'];
        if (error is Map<String, dynamic>) {
          return ApiException(
            code: (error['code'] as String?) ?? fallback.code,
            message: (error['message'] as String?) ?? fallback.message,
            statusCode: response.statusCode,
          );
        }
      }
    } on FormatException {
      return fallback;
    } on TypeError {
      return fallback;
    }
    return fallback;
  }
}
