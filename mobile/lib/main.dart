import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:in_app_update/in_app_update.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'core/api_client.dart';
import 'core/router.dart';
import 'core/theme.dart';

Future<void> _checkForPlayUpdate() async {
  if (!Platform.isAndroid) return;
  try {
    final info = await InAppUpdate.checkForUpdate();
    if (info.updateAvailability == UpdateAvailability.updateAvailable) {
      if (info.immediateUpdateAllowed && info.updatePriority >= 4) {
        await InAppUpdate.performImmediateUpdate();
      } else if (info.flexibleUpdateAllowed) {
        await InAppUpdate.startFlexibleUpdate();
        await InAppUpdate.completeFlexibleUpdate();
      }
    }
  } catch (_) {
    // Expected when sideloaded outside Google Play
  }
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  if (ApiConfig.isSupabaseConfigured) {
    await Supabase.initialize(
      url: ApiConfig.supabaseUrl,
      anonKey: ApiConfig.supabaseAnonKey,
    );
  }
  runApp(const ProviderScope(child: StudyMateApp()));
  _checkForPlayUpdate();
}

class StudyMateApp extends ConsumerWidget {
  const StudyMateApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    return MaterialApp.router(
      title: 'StudyMate AI',
      debugShowCheckedModeBanner: false,
      theme: buildStudyMateTheme(),
      routerConfig: router,
    );
  }
}
