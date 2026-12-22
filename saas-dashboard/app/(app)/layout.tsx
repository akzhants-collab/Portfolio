import { Rail, TabBar } from "@/components/Navigation";

/**
 * `panel` is a parallel route: the customer profile and the customer form open in it,
 * as a second glass window next to the page, while the list stays where it is.
 */
export default function AppLayout({ children, panel }: LayoutProps<"/">) {
  return (
    <>
      <div className="backdrop" />
      <div className="mx-auto flex max-w-[1400px] gap-5 px-3 pt-3 pb-28 sm:px-5 sm:pt-6 lg:px-6 lg:py-8
                      xl:has-[.side-panel]:max-w-none xl:has-[.side-panel]:pr-[452px]">
        <div className="lg:sticky lg:top-8 lg:flex lg:h-[calc(100vh-4rem)] lg:items-center">
          <Rail />
        </div>
        <div className="min-w-0 flex-1">
          <main className="glass rounded-[32px] p-4 sm:p-6 lg:rounded-[40px] lg:p-7">{children}</main>
          <TabBar />
        </div>
        {panel}
      </div>
    </>
  );
}
