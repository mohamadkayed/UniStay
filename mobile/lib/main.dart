import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/router/app_router.dart';
import 'core/theme/app_theme.dart';
import 'core/widgets/offline_view.dart';
import 'providers/auth_provider.dart';
import 'providers/connectivity_provider.dart';
import 'providers/profile_provider.dart';
import 'providers/saved_provider.dart';
import 'providers/search_provider.dart';

void main() {
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (context) => AuthProvider()),
        ChangeNotifierProvider(create: (context) => ConnectivityProvider()),
        // These three keep the student's data. When nobody is logged in they forget it (reset).
        ChangeNotifierProxyProvider<AuthProvider, ProfileProvider>(
          create: (context) => ProfileProvider(),
          update: (context, auth, profile) => (auth.isLoggedIn ? profile! : (profile!..reset())),
        ),
        ChangeNotifierProxyProvider<AuthProvider, SavedProvider>(
          create: (context) => SavedProvider(),
          update: (context, auth, saved) => (auth.isLoggedIn ? saved! : (saved!..reset())),
        ),
        ChangeNotifierProxyProvider<AuthProvider, SearchProvider>(
          create: (context) => SearchProvider(),
          update: (context, auth, search) => (auth.isLoggedIn ? search! : (search!..reset())),
        ),
      ],
      child: const UniStayApp(),
    ),
  );
}

class UniStayApp extends StatefulWidget {
  const UniStayApp({super.key});

  @override
  State<UniStayApp> createState() => _UniStayAppState();
}

class _UniStayAppState extends State<UniStayApp> {
  // Created once: if it were created in build, the navigation would restart on every rebuild
  late final AppRouter _appRouter = AppRouter(context.read<AuthProvider>());

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'UniStay',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      routerConfig: _appRouter.router,
      // When the phone has no network, the "You're offline" screen covers the app
      builder: (context, child) {
        final connectivity = context.watch<ConnectivityProvider>();
        return Stack(
          children: [
            child ?? const SizedBox.shrink(),
            if (connectivity.isOffline) Positioned.fill(child: OfflineView(onRetry: connectivity.recheck, isChecking: connectivity.isChecking)),
          ],
        );
      },
    );
  }
}
