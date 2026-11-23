class AppConfig {
  const AppConfig({required this.apiBaseUrl, required this.javaBaseUrl});

  final String apiBaseUrl;
  final String javaBaseUrl;

  factory AppConfig.fromEnvironment() {
    const api = String.fromEnvironment(
      'API_BASE_URL',
      defaultValue: 'http://localhost:4000',
    );
    const java = String.fromEnvironment(
      'JAVA_BASE_URL',
      defaultValue: 'http://localhost:8081',
    );
    return AppConfig(
      apiBaseUrl: stripTrailingSlash(api),
      javaBaseUrl: stripTrailingSlash(java),
    );
  }

  static String stripTrailingSlash(String value) =>
      value.replaceAll(RegExp(r'/+$'), '');
}
