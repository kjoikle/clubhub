import ClubNavbar from "@/components/club-navbar";

export default function ClubLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ClubNavbar />
      {children}
    </>
  );
}
