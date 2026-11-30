import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../widgets/app_bottom_nav.dart';

// The frame around the 4 owner tabs, with the black "+" button in the middle
class OwnerShell extends StatelessWidget {
  final StatefulNavigationShell navigationShell;
  const OwnerShell({super.key, required this.navigationShell});

  static const _items = [
    NavItem('Dashboard', Icons.grid_view_outlined),
    NavItem('Listings', Icons.apartment_outlined),
    NavItem('Inbox', Icons.chat_bubble_outline),
    NavItem('Profile', Icons.person_outline),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: AppBottomNav(
        items: _items,
        currentIndex: navigationShell.currentIndex,
        onTap: (index) => navigationShell.goBranch(index, initialLocation: index == navigationShell.currentIndex),
        onCenterTap: () => context.push('/owner/listing/new'),
      ),
    );
  }
}
