// The console's screens in menu order. A screen shows only to an account that holds its permission.
import type { ComponentType } from "react";
import type { ManagerPage } from "@/lib/page";
import { RequestsScreen } from "./requests/requests-screen";
import { CardsScreen } from "./cards/cards-screen";
import { CustomersScreen } from "./customers/customers-screen";
import { ChangesScreen } from "./changes/changes-screen";
import { ClassesScreen } from "./classes/classes-screen";
import { DocumentsScreen } from "./documents/documents-screen";
import { SettingsScreen } from "./settings/settings-screen";
import { TemplatesScreen } from "./templates/templates-screen";

import { TeamScreen } from "./team/team-screen";

export type Screen = { page: ManagerPage; permission: string; label: string; Component: ComponentType<{ theme: string }> };

export const SCREENS: Screen[] = [
	{ page: "manage/classes", permission: "classes.update", label: "classes.title", Component: ClassesScreen },
	{ page: "manage/requests", permission: "registrations.manage", label: "requests.title", Component: RequestsScreen },
	{ page: "manage/customers", permission: "customers.read", label: "customers.title", Component: CustomersScreen },
	{ page: "manage/cards", permission: "memberships.read", label: "cards.title", Component: CardsScreen },
	{ page: "manage/templates", permission: "templates.manage", label: "templates.title", Component: TemplatesScreen },
	{ page: "manage/documents", permission: "product_documents.manage", label: "documents.title", Component: DocumentsScreen },
	{ page: "manage/settings", permission: "product.cancellation_policy.update", label: "settings.title", Component: SettingsScreen },
	{ page: "manage/changes", permission: "product_change_requests.manage", label: "changes.nav", Component: ChangesScreen },
	{ page: "manage/team", permission: "product_user_roles.manage", label: "team.title", Component: TeamScreen },
];
