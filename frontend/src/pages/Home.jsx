import { signInWithPopup } from 'firebase/auth'
import { useState } from 'react'
import { auth, googleProvider } from '../../utils/firebase'
import api from '../../utils/axios'
import { FcGoogle } from "react-icons/fc";
import { useDispatch, useSelector } from 'react-redux';
import { setUserdata } from '../redux/userSlice';
import SideBar from '../components/SideBar';
import ChatArea from '../components/ChatArea';
import Artifact from '../components/Artifact';

function Home() {
    const {userData}=useSelector(state=>state.user)
    const dispatch=useDispatch()
    const [isLoggingIn, setIsLoggingIn] = useState(false)
    const [loginError, setLoginError] = useState('')

    const handleLogin = async (token) => {
        const { data } = await api.post("/api/auth/login", { token })
        dispatch(setUserdata(data))
    }


    const googleLogin = async () => {
        setIsLoggingIn(true)
        setLoginError('')

        try {
            const credential = await signInWithPopup(auth, googleProvider)
            const token = await credential.user.getIdToken()
            await handleLogin(token)
        } catch (error) {
            console.error('Login failed:', error.message)
            setLoginError('Login could not be completed. Please try again or check that the backend services are available.')
        } finally {
            setIsLoggingIn(false)
        }
    }
    return (
        <div className='h-screen  flex bg-[#0d0f14] text-white overflow-hidden'>

<SideBar/>
<ChatArea/>
<Artifact/>




{!userData &&   <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur'>
                <div className='w-[340px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5'>
                    <div className='flex flex-col gap-1'>
                        <h2 className='text-[17px] font-semibold text-slate-100 tracking-tight'>Welcome to AgentHive</h2>
                        <p className='text-[13px] text-slate-500'>Please login to continue using the app.</p>
                    </div>

                    {loginError && <p role='alert' className='text-[13px] text-red-400'>{loginError}</p>}

                    <button className='w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-black/90 bg-white hover:bg-gray-200 transition-all duration-150 cursor-pointer disabled:cursor-wait disabled:opacity-60' onClick={googleLogin} disabled={isLoggingIn}>
                        <FcGoogle size={15} />
                        {isLoggingIn ? 'Signing in...' : 'Continue With Google'}
                    </button>
                </div>
            </div>}
          
        </div>
    )
}

export default Home
