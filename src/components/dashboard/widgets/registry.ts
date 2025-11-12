"use client";

import React from "react";
import StatsWidget from "./StatsWidget";
import RecentProjectsWidget from "./RecentProjectsWidget";
import PlanWidget from "./PlanWidget";
import QuickActionsWidget from "./QuickActionsWidget";
import UsageWidget from "./UsageWidget";

export type WidgetComponent = (props: { compact?: boolean }) => JSX.Element;

import OnboardingWidget from "./OnboardingWidget";

export const registry: Record<string, WidgetComponent> = {
  onboarding: OnboardingWidget,
  stats: StatsWidget,
  usage: UsageWidget,
  recentProjects: RecentProjectsWidget,
  plan: PlanWidget,
  quickActions: QuickActionsWidget,
};
