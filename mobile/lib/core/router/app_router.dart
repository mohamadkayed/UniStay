import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';
import '../../providers/auth_provider.dart';
import '../../screens/auth/forgot_password_screen.dart';
import '../../screens/auth/login_screen.dart';
import '../../screens/auth/onboarding_screen.dart';
import '../../screens/auth/register_screen.dart';
import '../../screens/auth/splash_screen.dart';
import '../../screens/auth/verify_email_screen.dart';
import '../../screens/owner/listing_form_screen.dart';
import '../../screens/owner/listing_preview_screen.dart';
import '../../screens/owner/owner_dashboard_screen.dart';
import '../../screens/owner/owner_inbox_screen.dart';
import '../../screens/owner/owner_listings_screen.dart';
import '../../screens/owner/owner_profile_screen.dart';
import '../../screens/owner/owner_reviews_screen.dart';
import '../../screens/shared/notification_permission_screen.dart';
import '../../screens/shared/notifications_screen.dart';
import '../../screens/shared/offline_screen.dart';
import '../../screens/shared/settings_screen.dart';
import '../../screens/student/cost_calculator_screen.dart';
import '../../screens/student/inquiries_screen.dart';
import '../../screens/student/inquiry_details_screen.dart';
import '../../screens/student/listing_details_screen.dart';
import '../../screens/student/search_screen.dart';
import '../../screens/student/profile/account_screen.dart';
import '../../screens/student/profile/campus_budget_screen.dart';
import '../../screens/student/profile/lifestyle_screen.dart';
import '../../screens/student/profile/my_reviews_screen.dart';
import '../../screens/student/profile/personal_info_screen.dart';
import '../../screens/student/student_home_screen.dart';
import '../../screens/student/student_profile_screen.dart';
import '../../screens/student/wishlist_screen.dart';
import '../../screens/student/write_review_screen.dart';
import 'owner_shell.dart';
import 'student_shell.dart';

// Pages a logged-out person may open
const _publicPaths = ['/splash', '/onboarding', '/register', '/verify-email', '/login', '/forgot-password', '/offline'];

class AppRouter {
  final AuthProvider auth;
  AppRouter(this.auth);

  late final GoRouter router = GoRouter(
    initialLocation: '/splash',
    refreshListenable: auth, // runs redirect again whenever the user logs in or out
    redirect: _redirect,
    routes: [
      // ----- Auth -----
      GoRoute(path: '/splash', builder: (context, state) => const SplashScreen()),
      GoRoute(path: '/onboarding', builder: (context, state) => const OnboardingScreen()),
      GoRoute(path: '/register', builder: (context, state) => const RegisterScreen()),
      GoRoute(path: '/verify-email', builder: (context, state) => VerifyEmailScreen(email: state.extra as String?)),
      GoRoute(path: '/login', builder: (context, state) => const LoginScreen()),
      GoRoute(path: '/forgot-password', builder: (context, state) => const ForgotPasswordScreen()),

      // ----- Student: 5 tabs -----
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => StudentShell(navigationShell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/student/home', builder: (context, state) => const StudentHomeScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/student/search', builder: (context, state) => const SearchScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/student/wishlist', builder: (context, state) => const WishlistScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/student/inquiries', builder: (context, state) => const InquiriesScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/student/profile', builder: (context, state) => const StudentProfileScreen())]),
        ],
      ),
      // Student screens without the bottom bar
      GoRoute(path: '/listing/:id', builder: (context, state) => ListingDetailsScreen(listingId: state.pathParameters['id']!)),
      GoRoute(path: '/cost-calculator/:id', builder: (context, state) => CostCalculatorScreen(listingId: state.pathParameters['id']!)),
      GoRoute(path: '/inquiry/:id', builder: (context, state) => InquiryDetailsScreen(inquiryId: state.pathParameters['id']!)),
      GoRoute(path: '/profile/personal', builder: (context, state) => const PersonalInfoScreen()),
      GoRoute(path: '/profile/campus-budget', builder: (context, state) => const CampusBudgetScreen()),
      GoRoute(path: '/profile/lifestyle', builder: (context, state) => const LifestyleScreen()),
      GoRoute(path: '/profile/reviews', builder: (context, state) => const MyReviewsScreen()),
      GoRoute(path: '/profile/account', builder: (context, state) => const AccountScreen()),
      GoRoute(path: '/review/:listingId', builder: (context, state) => WriteReviewScreen(listingId: state.pathParameters['listingId']!)),

      // ----- Owner: 4 tabs + the "+" button -----
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => OwnerShell(navigationShell: shell),
        branches: [
          StatefulShellBranch(routes: [GoRoute(path: '/owner/dashboard', builder: (context, state) => const OwnerDashboardScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/owner/listings', builder: (context, state) => OwnerListingsScreen(initialFilter: state.uri.queryParameters['filter']))]),
          StatefulShellBranch(routes: [GoRoute(path: '/owner/inbox', builder: (context, state) => const OwnerInboxScreen())]),
          StatefulShellBranch(routes: [GoRoute(path: '/owner/profile', builder: (context, state) => const OwnerProfileScreen())]),
        ],
      ),
      GoRoute(path: '/owner/listing/new', builder: (context, state) => const ListingFormScreen()),
      GoRoute(path: '/owner/listing/:id/edit', builder: (context, state) => ListingFormScreen(listingId: state.pathParameters['id'], startStep: int.tryParse(state.uri.queryParameters['step'] ?? '') ?? 0)),
      GoRoute(path: '/owner/listing/:id/preview', builder: (context, state) => ListingPreviewScreen(listingId: state.pathParameters['id']!)),
      GoRoute(path: '/owner/reviews', builder: (context, state) => const OwnerReviewsScreen()),

      // ----- Shared -----
      GoRoute(path: '/notifications', builder: (context, state) => const NotificationsScreen()),
      GoRoute(path: '/settings', builder: (context, state) => const SettingsScreen()),
      GoRoute(path: '/settings/password', builder: (context, state) => const AccountScreen()),
      GoRoute(path: '/notification-permission', builder: (context, state) => const NotificationPermissionScreen()),
      GoRoute(path: '/offline', builder: (context, state) => const OfflineScreen()),
    ],
  );

  // Runs before every navigation. Returns a new path to go there instead, or null to stay.
  String? _redirect(BuildContext context, GoRouterState state) {
    final path = state.matchedLocation;

    // Still reading the saved token: wait on the splash screen
    if (!auth.isReady) return path == '/splash' ? null : '/splash';

    final homePath = auth.role == 'owner' ? '/owner/dashboard' : '/student/home';

    if (!auth.isLoggedIn) {
      if (_publicPaths.contains(path) && path != '/splash') return null;
      return auth.hasSeenOnboarding ? '/login' : '/onboarding';
    }

    // The first time after a login: ask about notifications (the screen can also be opened later from Profile)
    if (auth.needsPermissionPrompt && path != '/notification-permission') return '/notification-permission';

    // Logged in: the auth pages are not needed any more
    if (_publicPaths.contains(path) && path != '/offline') return homePath;

    // A student cannot open owner pages and the other way around
    if (auth.role == 'owner' && path.startsWith('/student')) return homePath;
    if (auth.role == 'student' && path.startsWith('/owner')) return homePath;
    return null;
  }
}
