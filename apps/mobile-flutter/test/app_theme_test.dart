import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:careerconnect_demo/app.dart';
import 'package:careerconnect_demo/config.dart';

void main() {
  testWidgets('app follows the system brightness setting', (tester) async {
    await tester.pumpWidget(
      const CareerConnectApp(
        config: AppConfig(
          apiBaseUrl: 'http://node.test',
          javaBaseUrl: 'http://java.test',
        ),
      ),
    );

    final MaterialApp app = tester.widget(find.byType(MaterialApp));
    expect(app.themeMode, ThemeMode.system);
    expect(app.theme?.brightness, Brightness.light);
    expect(app.theme?.textTheme.bodyMedium?.fontFamily, 'Fraunces');
    expect(app.darkTheme?.brightness, Brightness.dark);
    expect(app.darkTheme?.textTheme.bodyMedium?.fontFamily, 'Fraunces');
  });
}
