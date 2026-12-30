import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class StudyMateColors {
  static const creamWhite = Color(0xFFFFF9E9);
  static const surfaceWhite = Color(0xFFFFFFFF);
  static const onSurface = Color(0xFF171717);
  static const onSurfaceMuted = Color(0xFF646464);
  static const outlineSoft = Color(0xFF171717);

  static const pastelPink = Color(0xFFFFE45C);
  static const pastelPinkSoft = Color(0xFFFFF9E9);
  static const warmPeach = Color(0xFFFFE45C);
  static const warmPeachSoft = Color(0xFFFFE45C);

  static const mutedTeal = Color(0xFFB8E6C9);
  static const tealDeep = Color(0xFF171717);
  static const tealSoft = Color(0xFFB8E6C9);

  static const coralPink = Color(0xFFFF8066);
  static const coralDeep = Color(0xFF171717);
  static const coralSoft = Color(0xFFFF8066);

  static const tangerine = Color(0xFFFFE45C);
  static const warmOrangeSoft = Color(0xFFFFE45C);

  static const lavender = Color(0xFFC6B5FF);
  static const lavenderSoft = Color(0xFFC6B5FF);
  static const deepPlum = Color(0xFF171717);

  static const skyBlue = Color(0xFF8BD5F5);
  static const skyBlueSoft = Color(0xFF8BD5F5);

  static const lemonYellow = Color(0xFFFFE45C);
  static const mintGreen = Color(0xFFB8E6C9);
  static const charcoal = Color(0xFF171717);

  static const error = Color(0xFFBA1A1A);
  static const errorContainer = Color(0xFFFFE4E4);
}

ThemeData buildStudyMateTheme() {
  final base = ThemeData.light(useMaterial3: true);
  return base.copyWith(
    scaffoldBackgroundColor: StudyMateColors.creamWhite,
    colorScheme: ColorScheme.fromSeed(
      seedColor: StudyMateColors.lemonYellow,
      surface: StudyMateColors.creamWhite,
      onSurface: StudyMateColors.onSurface,
      error: StudyMateColors.error,
    ),
    textTheme: base.textTheme.apply(
      fontFamily: GoogleFonts.archivo().fontFamily,
      bodyColor: StudyMateColors.onSurface,
      displayColor: StudyMateColors.onSurface,
    ),
  );
}
