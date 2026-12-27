import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:studymate_mobile/main.dart';

void main() {
  testWidgets('StudyMateApp renders landing screen', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: StudyMateApp()));
    await tester.pumpAndSettle();
    expect(find.text('StudyMate AI'), findsOneWidget);
  });
}
