'use client'

import React from 'react'
import '../../styles/globals.css'
import Link from 'next/link'
import { useTheme } from '@/hooks/useTheme'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

import { FaGamepad, FaDiscord, FaGithub, FaGlobe } from 'react-icons/fa'
import { FaXTwitter } from "react-icons/fa6"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { LogOut, Settings, User, Moon, Sun } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { isTokenValid, removeToken } from '@/lib/auth'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '@/stores/redux/slices/authSlice'
import { useToast } from '@/hooks/useToast'
import { AppDispatch, RootState } from '@/stores/redux/store'

export function Header() {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { toast } = useToast()
  const { isDark, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Lấy trạng thái đăng nhập từ Redux store
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState('')

  // Xử lý hydration và kiểm tra đăng nhập
  useEffect(() => {
    setMounted(true)

    // Kiểm tra trạng thái đăng nhập
    const checkAuthStatus = () => {
      // Ưu tiên sử dụng trạng thái từ Redux nếu đã được hydrate
      if (isAuthenticated) {
        setIsLoggedIn(true)
        setUsername(user?.username || 'User')
      } else {
        // Fallback kiểm tra token nếu Redux chưa được hydrate
        const loggedIn = isTokenValid()
        setIsLoggedIn(loggedIn)

        // Lấy thông tin người dùng từ localStorage nếu đã đăng nhập
        if (loggedIn) {
          try {
            const userStr = localStorage.getItem('user')
            if (userStr) {
              const userObj = JSON.parse(userStr)
              setUsername(userObj.username || 'User')
            }
          } catch (error) {
            console.error('Error parsing user data:', error)
          }
        }
      }
    }

    checkAuthStatus()
  }, [isAuthenticated, user])

  const handleLogout = async () => {
    try {
      // Dispatch action logout để cập nhật Redux store
      await dispatch(logout()).unwrap()

      // Hiển thị thông báo
      toast({
        title: 'Đăng xuất thành công',
        description: 'Bạn đã đăng xuất khỏi hệ thống',
        variant: 'default'
      })

      // Cập nhật trạng thái UI (mặc dù useEffect sẽ làm điều này khi Redux cập nhật)
      setIsLoggedIn(false)
      setUsername('')

      // Chuyển hướng về trang chủ
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)

      // Trong trường hợp lỗi, vẫn xóa token và thông tin người dùng
      removeToken()
      localStorage.removeItem('user')

      // Hiển thị thông báo
      toast({
        title: 'Có lỗi xảy ra',
        description: 'Vẫn tiến hành đăng xuất. Vui lòng thử đăng nhập lại.',
        variant: 'destructive'
      })

      // Cập nhật UI và chuyển hướng
      setIsLoggedIn(false)
      router.push('/')
    }
  }

  // Lấy chữ cái đầu tiên của username cho avatar
  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  return (
    <header className='sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
      <div className='container flex h-16 items-center justify-between py-4'>
        <div className='flex items-center gap-2'>
          <Link href='/' className='text-xl font-bold'>
            Next.js 15 Starter
          </Link>
        </div>

        <nav className='flex items-center gap-4'>
          {/* Hiển thị các liên kết chính */}
          <Link href='/about' className='hidden text-sm font-medium hover:underline md:block'>
            About
          </Link>
          <Link href='/services' className='hidden text-sm font-medium hover:underline md:block'>
            Services
          </Link>
          <Link href='/blog' className='hidden text-sm font-medium hover:underline md:block'>
            Blog
          </Link>

          {/* Theme toggle button */}
          <button
            onClick={toggleTheme}
            className='rounded-md bg-muted/60 p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground'
            aria-label='Toggle theme'
          >
            {mounted &&
              (isDark ? (
                <Sun size={18} className='text-yellow-500' />
              ) : (
                <Moon size={18} className='text-blue-500' />
              ))}
          </button>

          {/* Hiển thị nút đăng nhập hoặc dropdown menu tùy thuộc vào trạng thái đăng nhập */}
          {mounted && isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  className='relative flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary hover:bg-primary/20'
                >
                  {getInitials(username)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className='w-56' align='end' forceMount>
                <DropdownMenuLabel className='font-normal'>
                  <div className='flex flex-col space-y-1'>
                    <p className='text-sm font-medium leading-none'>{username}</p>
                    <p className='text-xs leading-none text-muted-foreground'>
                      {username.toLowerCase()}@example.com
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/profile')}>
                  <User className='mr-2 h-4 w-4' />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/settings')}>
                  <Settings className='mr-2 h-4 w-4' />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className='mr-2 h-4 w-4' />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href='/login'>
              <Button variant='outline' size='sm' className='bg-background hover:bg-muted'>
                Login
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className='footer'>
      <div className='container-footer'>
      <div className='logo-footer'>
        <a href='/'>
         <svg className="logo" width={433} height={133.9} viewBox="0 0 3518 602" xmlns="http://www.w3.org/2000/svg">
            <path d="M3227.15 465.507C3151.69 465.507 3084.63 410.83 3067.36 335.342H3515.4C3515.4 335.342 3517.8 
            307.991 3517.8 298.315C3517.8 138.096 3387.45 7.71484 3227.23 7.71484C3067.01 7.71484 2936.66 138.069 
            2936.66 298.315C2936.66 458.561 3066.28 585.888 3227.23 585.888C3388.18 585.888 3482.15 467.318 3505.61 
            381.478H3369.04C3369.04 381.478 3325.61 465.507 3227.15 465.507ZM3227.23 128.041C3299.58 128.041 3362.39 
            175.826 3383.91 247.044H3070.55C3091.98 175.826 3154.82 128.041 3227.23 128.041Z">
            </path>
            <path d="M1517.47 585.888C1357.25 585.888 1231.57 456.885 1231.57 298.315C1231.57 139.744 1361.92 7.71484 
            1522.14 7.71484C1682.36 7.71484 1812.72 143.204 1812.72 296.774C1812.72 362.208 1812.72 571.482 1812.72 
            571.482H1699.9V479.805L1691.69 477.642C1671.82 526.346 1599.88 585.888 1517.47 585.888ZM1522.14 128.041C1431.65 
            128.041 1358 204.016 1358 297.423C1358 390.83 1431.63 465.534 1522.14 465.534C1612.66 465.534 1686.28 390.127 
            1686.28 297.423C1686.28 204.718 1612.66 128.041 1522.14 128.041Z">
            </path>
            <path d="M2134.6 585.888C1974.38 585.888 1848.73 456.885 1848.73 298.315C1848.73 139.744 1979.08 7.71484 
            2139.3 7.71484C2299.52 7.71484 2429.88 143.204 2429.88 296.774C2429.88 362.208 2429.88 571.482 2429.88 
            571.482H2317.06V479.805L2308.85 477.642C2288.98 526.346 2217.01 585.888 2134.6 585.888ZM2139.3 128.041C2048.82 
            128.041 1975.17 204.016 1975.17 297.423C1975.17 390.83 2048.79 465.534 2139.3 465.534C2229.82 465.534 2303.44 
            390.127 2303.44 297.423C2303.44 204.718 2229.82 128.041 2139.3 128.041Z">
            </path> 
            <path d="M2619.27 571.425L2387.72 22.1719H2514.4L2684.11 426.774L2853.84 22.1719H2980.49L2748.97 571.425H2619.27Z">
            </path>
            <path d="M560.821 0C251.059 0 -0.0810629 255.924 1.96281e-05 571.524H143.273C143.273 335.006 328.736 143.246 
            560.821 143.246C792.906 143.246 978.369 335.006 978.369 571.524H1121.64C1121.7 255.924 870.556 0 560.821 0Z">
            </path>
            <circle cx="710" cy="471" r="114"></circle>
            <circle cx="412" cy="471" r="114"></circle>
          </svg>
        </a>
        <p className='logo-des'>
          Aave.com provides information and resources about the fundamentals 
        of the decentralised non-custodial liquidity protocol called the 
        Aave Protcol, comprised of open-source self-executing smart
        contracts that are deployed on various permissionless public blockchains,
        such as Ethereum (the "Aave Protocol" or the "Protocol"). Aave Labs does 
        not control or operate any version of the Aave Protocol do any blockchain network.
        </p>
      </div>
      <div className='container-footer-list'>
        <li>
          <h4 className="resources">Resources</h4>
          <ul className="resources-container">
            <li><Link href="#">Brand</Link></li>
            <li><Link href="#">FAQ</Link></li>
            <li><Link href="#">Help & Support</Link></li>
            <li><Link href="#">Governance</Link></li>
          </ul>
        </li>  
        <li>
          <h4 className="developers">Developers</h4>
          <ul className="dev-container">
            <li><Link href="#">Documentation</Link></li>
            <li><Link href="#">Technical Paper</Link></li>
            <li><Link href="#">Security</Link></li>
            <li><Link href="#">Bug Bounty</Link></li>
          </ul>
        </li>   
        <li>
          <h4 className="company">Company</h4>
          <ul className="company-container">
            <li><Link href="#">Privacy Policy</Link></li>
            <li><Link href="#">Terms of Use</Link></li>
            <li><Link href="#">Contact</Link></li>
          </ul>
        </li> 
        </div>    
      </div> 
      <div className='social'>
            <a href="https://x.com/aave"><FaXTwitter /></a>
            <a href="https://discord.com/invite/aave"><FaDiscord /></a>
            <a href="https://hey.xyz/u/aave" className='icon-social'>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M12.3915 2.97978C13.1293 2.36863 13.9525 2.13611 14.7419 2.19489C15.5839 2.2576 16.3633 2.64948 16.9452 3.2187C17.5272 
              3.78797 17.927 4.54937 17.991 5.37111C18.0556 6.20034 17.7759 7.06887 17.0387 7.83107C16.9712 7.90127 16.9023 7.97053 16.8319 8.03893C16.4658 8.397 16.0865 8.716 15.7013 
              9.0001C16.0866 9.2843 16.4659 9.6033 16.8321 9.9615C16.9013 10.0296 16.9702 10.0989 17.0373 10.1679C17.7749 10.9294 18.0555 11.7983 17.9911 12.6275C17.9273 13.4491 17.5277 
              14.2106 16.9459 14.7801C16.3641 15.3495 15.5849 15.7417 14.7427 15.8047C13.9533 15.8637 13.13 15.6315 12.3918 15.0206C12.3125 15.9627 11.8989 16.696 11.2986 17.2001C10.6584 
              17.7378 9.82407 18 9.00013 18C8.17627 18 7.34193 17.7378 6.70173 17.2001C6.10134 16.6959 5.68777 15.9625 5.60847 15.0202C4.87073 15.6313 4.04755 15.8639 3.25815 15.8051C2.41604 
              15.7424 1.63676 15.3505 1.05481 14.7813C0.472811 14.212 0.073 13.4506 0.00899762 12.6289C-0.0555881 11.7997 0.224048 10.9311 0.961353 10.1689C1.02881 10.0987 1.09772 10.0295 
              1.16809 9.9611C1.5342 9.603 1.91347 9.284 2.29869 8.99987C1.91341 8.71567 1.53409 8.39667 1.16792 8.03847C1.0987 7.97034 1.0298 7.90113 0.962667 7.83213C0.225013 7.0706 
              -0.0554403 6.20169 0.00893776 5.37247C0.072724 4.55088 0.472277 3.78938 1.05409 3.21992C1.63587 2.65049 2.41506 2.2583 3.2573 2.19533C4.04668 2.13631 4.86999 2.36855 5.60818 
              2.9794C5.68755 2.03724 6.10109 1.30397 6.7014 0.79986C7.3416 0.2622 8.17593 0 8.99987 0C9.82373 0 10.6581 0.2622 11.2983 0.79986C11.8987 1.30404 12.3123 2.03744 12.3915 
              2.97978ZM6.26667 8.2C5.97211 8.2 5.73333 8.4388 5.73333 8.73333V10C5.73333 10.2945 5.97211 10.5333 6.26667 10.5333C6.56122 10.5333 6.8 10.2945 6.8 10V8.73333C6.8 8.4388 
              6.56122 8.2 6.26667 8.2ZM11.7333 8.2C11.4388 8.2 11.2 8.4388 11.2 8.73333V10C11.2 10.2945 11.4388 10.5333 11.7333 10.5333C12.0279 10.5333 12.2667 10.2945 12.2667 10V8.73333C12.2667 
              8.4388 12.0279 8.2 11.7333 8.2ZM10.3335 9.6995C10.4357 9.9757 10.2947 10.2826 10.0185 10.3849C9.70053 10.5026 9.35713 10.5667 9 10.5667C8.64287 10.5667 8.29947 10.5026 7.98147 
              10.3849C7.70527 10.2826 7.56427 9.9757 7.66653 9.6995C7.7688 9.4233 8.07567 9.2823 8.35187 9.3845C8.55307 9.4591 8.77113 9.5 9 9.5C9.22887 9.5 9.44693 9.4591 9.64813 9.3845C9.92433
              9.2823 10.2312 9.4233 10.3335 9.6995Z" fill="#8F8E8E"/>
            </svg>
            </a>
            <a href="https://github.com/aave"><FaGithub /></a>
            <a href="https://dune.com/aavelabs" className='icon-social'>
              <svg width="18" height="18" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M10.1251 20.6888C15.717 20.6888 20.2502 16.1558 20.2502 10.5639C20.2502 10.4708 20.2489 10.3781 20.2463 10.2856L1.77246 16.2882C3.59732 18.9459 6.65767 20.6888 10.1251 
                20.6888Z" fill="#8f8e8e" fill-opacity="0.5"/>
                <path d="M20.2498 10.6358C20.2499 10.6114 20.25 10.587 20.25 10.5625C20.25 4.97062 15.7169 0.4375 10.125 0.4375C4.53312 0.4375 0 4.97062 0 10.5625C0 12.6874 0.654578 14.6594 1.77309 
                16.288L20.2462 10.2856C20.2488 10.3781 20.25 10.4708 20.25 10.5639C20.25 10.5879 20.2499 10.6119 20.2498 10.6358Z" fill="#8f8e8e"/>
              </svg>
            </a>
          </div>
    </footer>
  )
}
