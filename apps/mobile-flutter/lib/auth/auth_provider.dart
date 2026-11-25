import 'package:flutter/foundation.dart';

import '../core/api_client.dart';
import 'auth_repository.dart';

class AuthProvider extends ChangeNotifier {
  AuthProvider({required AuthRepository authRepository})
      : _authRepository = authRepository;

  final AuthRepository _authRepository;

  AuthSession? _session;
  String? _error;
  bool _loading = false;

  AuthSession? get session => _session;
  String? get error => _error;
  bool get loading => _loading;
  bool get isAuthenticated => _session != null;

  Future<bool> signIn(String email, String password) async {
    _loading = true;
    _error = null;
    notifyListeners();
    try {
      _session = await _authRepository.login(email, password);
      return true;
    } on ApiException catch (error) {
      _error = error.message;
      return false;
    } catch (_) {
      _error = 'Unable to reach the API. Check the base URLs and try again.';
      return false;
    } finally {
      _loading = false;
      notifyListeners();
    }
  }

  void signOut() {
    _session = null;
    _error = null;
    notifyListeners();
  }
}
