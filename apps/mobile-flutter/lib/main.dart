import 'package:flutter/material.dart';

import 'app.dart';
import 'config.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(CareerConnectApp(config: AppConfig.fromEnvironment()));
}
