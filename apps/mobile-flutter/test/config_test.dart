import 'package:flutter_test/flutter_test.dart';

import 'package:careerconnect_demo/config.dart';

void main() {
  test('AppConfig uses documented defaults', () {
    final environment = AppConfig.fromEnvironment();

    expect(environment.apiBaseUrl, 'http://localhost:4000');
    expect(environment.javaBaseUrl, 'http://localhost:8081');
  });

  test('AppConfig strips trailing slashes', () {
    expect(
      AppConfig.stripTrailingSlash('http://localhost:4000///'),
      'http://localhost:4000',
    );
    expect(
      AppConfig.stripTrailingSlash('http://localhost:8081/'),
      'http://localhost:8081',
    );
  });
}
