import { GetServerSideProps } from "next"
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server"
import LoginForm from "@/components/auth/login-form"

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  if (!isSupabaseConfigured) {
    return {
      props: {
        supabaseReady: false,
      },
    }
  }

  const supabase = await createClient(ctx)
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session) {
    return {
      redirect: {
        destination: "/dashboard",
        permanent: false,
      },
    }
  }

  return {
    props: {
      supabaseReady: true,
    },
  }
}

export default function LoginPage({ supabaseReady }: { supabaseReady: boolean }) {
  if (!supabaseReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold mb-4">Connect Supabase to get started</h1>
      </div>
    )
  }

  return <LoginForm />
}
