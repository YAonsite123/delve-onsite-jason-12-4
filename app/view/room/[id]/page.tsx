import { AccessModal } from "@/app/components/(viewer)/AccessModal";
import { Room } from "@/app/views/Room";
const Viewing = () => {
  // load all files for viewing - assume defaultly no access in general
  // l1: check if owner
  // l2: if not owner, check if previously granted in cookie / supabase
  // l3: if not granted, show request access panel
  // handle in middleware - check authentication

  // if user is owner, controls will be shown to elevate access

  // controls:

  // admin
  // add file
  // remove file
  // set access codes
  // share room link to emails
  // preview as viewer
  // download files (as zip, individual...)

  // viewer
  // request more access (if limited)
  // download files
  // preview files

  return (
    <main className="">
        <AccessModal />
        {/* <Room /> */}
    </main>
  );
};

export default Viewing;
