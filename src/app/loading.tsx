import { Spinner } from "@/components/atoms";

export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Spinner />
    </div>
  );
}
