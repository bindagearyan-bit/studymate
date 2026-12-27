import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class StudyMateColors {
  static const creamWhite = Color(0xFFFFF9E9);
  static const surfaceWhite = Color(0xFFFFFFFF);
  static const onSurface = Color(0xFF30343B);
  static const onSurfaceMuted = Color(0xFF595F60);
  static const outlineSoft = Color(0xFFEDE6D4);

  static const pastelPink = Color(0xFFFCE7F3);
  static const pastelPinkSoft = Color(0xFFFDF2F8);
  static const warmPeach = Color(0xFFF3D6BF);
  static const warmPeachSoft = Color(0xFFFFEEE1);

  static const mutedTeal = Color(0xFF438F83);
  static const tealDeep = Color(0xFF1B6A5E);
  static const tealSoft = Color(0xFFE9F3EF);

  static const coralPink = Color(0xFFF47D8A);
  static const coralDeep = Color(0xFF904859);
  static const coralSoft = Color(0xFFFFE4E8);

  static const tangerine = Color(0xFFFFAD66);
  static const warmOrangeSoft = Color(0xFFFFEEE0);

  static const lavender = Color(0xFFB9A5F5);
  static const lavenderSoft = Color(0xFFEFE9FE);
  static const deepPlum = Color(0xFF49354F);

  static const skyBlue = Color(0xFFA9D8F5);
  static const skyBlueSoft = Color(0xFFE6F4FC);

  static const lemonYellow = Color(0xFFF7DF82);
  static const mintGreen = Color(0xFFBCE6D5);
  static const charcoal = Color(0xFF30343B);

  static const error = Color(0xFFBA1A1A);
  static const errorContainer = Color(0xFFFFEDEA);
}

ThemeData buildStudyMateTheme() {
  final base = ThemeData.light(useMaterial3: true);
  return base.copyWith(
    scaffoldBackgroundColor: StudyMateColors.creamWhite,
    colorScheme: ColorScheme.fromSeed(
      seedColor: StudyMateColors.mutedTeal,
      surface: StudyMateColors.creamWhite,
      onSurface: StudyMateColors.onSurface,
      error: StudyMateColors.error,
    ),
    textTheme: GoogleFonts.nunitoSansTextTheme(base.textTheme).apply(
      bodyColor: StudyMateColors.onSurface,
      displayColor: StudyMateColors.onSurface,
    ),
  );
}
