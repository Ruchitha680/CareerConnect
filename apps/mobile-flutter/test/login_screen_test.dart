import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';

import 'package:careerconnect_demo/auth/auth_provider.dart';
import 'package:careerconnect_demo/auth/auth_repository.dart';
import 'package:careerconnect_demo/core/api_client.dart';
import 'package:careerconnect_demo/screens/login_screen.dart';

class FakeAuthRepository extends AuthRepository {
  FakeAuthRepository({this.session})
    : super(
        api: ApiClient(
          apiBaseUrl: 'http://node.test',
          javaBaseUrl: 'http://java.test',
        ),
      );

  final AuthSession? session;

  @override
  Future<AuthSession> login(String email, String password) async {
    if (session == null) {
      throw const ApiException(
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password',
        statusCode: 401,
      );
    }
    return session!;
  }
}

Widget buildScreen(AuthRepository repository) {
  return ChangeNotifierProvider<AuthProvider>(
    create: (_) => AuthProvider(authRepository: repository),
    child: const MaterialApp(home: LoginScreen()),
  );
}

void main() {
  testWidgets('validates the email before signing in', (tester) async {
    await tester.pumpWidget(buildScreen(FakeAuthRepository()));

    await tester.tap(find.byType(FilledButton));
    await tester.pump();

    expect(find.text('Enter a valid email'), findsOneWidget);
  });

  testWidgets('stores the session after a successful sign in', (tester) async {
    const session = AuthSession(
      user: AuthUser(
        id: 'user-1',
        email: 'seeker@example.com',
        fullName: 'A Seeker',
        role: 'JOB_SEEKER',
      ),
      accessToken: 'access-1',
    );
    await tester.pumpWidget(
      buildScreen(FakeAuthRepository(session: session)),
    );

    await tester.enterText(
      find.byType(TextFormField).at(0),
      'seeker@example.com',
    );
    await tester.enterText(find.byType(TextFormField).at(1), 'password123');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();

    final auth = tester.element(find.byType(LoginScreen)).read<AuthProvider>();
    expect(auth.isAuthenticated, isTrue);
    expect(auth.session?.accessToken, 'access-1');
  });
}
