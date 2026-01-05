import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import type { OTPInputProps } from "@/types/auth.types"

export default function OTPInput({ value, onChange, maxLength = 6 }: OTPInputProps) {
  return (
    <div className="flex justify-center">
      <InputOTP
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        containerClassName="gap-1"
      >
        <InputOTPGroup className="gap-2 sm:gap-3">
          <InputOTPSlot index={0} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
          <InputOTPSlot index={1} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
          <InputOTPSlot index={2} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
        </InputOTPGroup>

        <InputOTPSeparator />

        <InputOTPGroup className="gap-2 sm:gap-3">
          <InputOTPSlot index={3} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
          <InputOTPSlot index={4} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
          <InputOTPSlot index={5} className="h-10 w-10 text-lg sm:h-14 sm:w-14 sm:text-2xl" />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
