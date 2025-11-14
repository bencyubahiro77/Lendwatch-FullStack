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
        <InputOTPGroup className="gap-3">
          <InputOTPSlot index={0} className="h-14 w-14 text-2xl" />
          <InputOTPSlot index={1} className="h-14 w-14 text-2xl" />
          <InputOTPSlot index={2} className="h-14 w-14 text-2xl" />
        </InputOTPGroup>

        <InputOTPSeparator />

        <InputOTPGroup className="gap-3">
          <InputOTPSlot index={3} className="h-14 w-14 text-2xl" />
          <InputOTPSlot index={4} className="h-14 w-14 text-2xl" />
          <InputOTPSlot index={5} className="h-14 w-14 text-2xl" />
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
