/**
 * ResourcesPage - Main page for managing and viewing club resources.
 *
 * Structure:
 * - Header: Displays page title and description.
 * - Tabs: Switch between Alumni, Accounts, and Documents sections.
 *   - Alumni: Shows AlumniDirectory component for managing alumni.
 *   - Accounts: Shows AccountsDatabase component for managing accounts.
 *   - Documents: Placeholder for club documents.
 *
 * Usage:
 * Use as the main entry point for club resource management in the club-navbar route.
 */
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Contact, NotebookIcon } from "lucide-react";
import AccountsDatabase from "@/components/resources/accounts-database";
import AlumniDirectory from "@/components/resources/alumni-directory";
import { SlSocialInstagram } from "react-icons/sl";

export default function ResourcesPage() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-25">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <NotebookIcon className="h-8 w-8" />
              Resources
            </h1>
            <p className="mt-2">Manage and view all club resources</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="alumni">
          <TabsList>
            <TabsTrigger
              value="alumni"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Alumni <Contact className="inline-block ml-2 h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger
              value="accounts"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Accounts{" "}
              <SlSocialInstagram className="inline-block ml-2 h-4 w-4" />
            </TabsTrigger>
          </TabsList>
          <TabsContent value="alumni">
            <AlumniDirectory />
          </TabsContent>
          <TabsContent value="accounts">
            <AccountsDatabase />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
