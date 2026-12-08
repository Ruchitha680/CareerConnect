import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'auth/auth_provider.dart';
import 'auth/auth_repository.dart';
import 'config.dart';
import 'core/api_client.dart';
import 'jobs/job_repository.dart';
import 'screens/jobs_screen.dart';
import 'screens/login_screen.dart';

class CareerConnectApp extends StatelessWidget {
  const CareerConnectApp({super.key, required this.config});

  final AppConfig config;

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<AppConfig>.value(value: config),
        ChangeNotifierProvider<AuthProvider>(
          create:
              (_) => AuthProvider(
                authRepository: AuthRepository(
                  api: ApiClient(
                    apiBaseUrl: config.apiBaseUrl,
                    javaBaseUrl: config.javaBaseUrl,
                  ),
                ),
              ),
        ),
      ],
      child: const _AppView(),
    );
  }
}

class _AppView extends StatelessWidget {
  const _AppView();

  @override
  Widget build(BuildContext context) {
    final session = context.watch<AuthProvider>().session;
    final config = context.read<AppConfig>();

    return MaterialApp(
      title: 'CareerConnect Demo',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.system,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: Colors.indigo,
        brightness: Brightness.light,
        fontFamily: 'Fraunces',
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: Colors.indigo,
        brightness: Brightness.dark,
        fontFamily: 'Fraunces',
      ),
      home:
          session == null
              ? const LoginScreen()
              : JobsScreen(
                repository: JobRepository(
                  api: ApiClient(
                    apiBaseUrl: config.apiBaseUrl,
                    javaBaseUrl: config.javaBaseUrl,
                  ),
                ),
                accessToken: session.accessToken,
                user: session.user,
                onSignOut: context.read<AuthProvider>().signOut,
              ),
    );
  }
}
