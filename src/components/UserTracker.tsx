'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '@/context/AuthContext';

export default function UserTracker() {
  const pathname = usePathname();
  const { user } = useAuth();

  useEffect(() => {
    async function track() {
      // 1. Identificação do Visitante
      let visitorId = localStorage.getItem('autolandrini_visitor_id');
      if (!visitorId) {
        visitorId = uuidv4();
        localStorage.setItem('autolandrini_visitor_id', visitorId);
        
        supabase.from('visitor_logs').insert([{
          visitor_id: visitorId,
          user_agent: navigator.userAgent,
          device_info: {
            screen: `${window.screen.width}x${window.screen.height}`,
            language: navigator.language,
            platform: navigator.platform
          }
        }]).then();
      } else {
        supabase.from('visitor_logs').update({ last_seen: new Date().toISOString() }).eq('visitor_id', visitorId).then();
      }

      // 2. Log de Atividade Geral
      supabase.from('user_activity').insert([{
        user_id: user?.id || null,
        event_type: 'page_view',
        page_url: pathname,
        metadata: {
          visitor_id: visitorId,
          userAgent: navigator.userAgent
        }
      }]).then();

      // 3. Histórico de Lotes
      if (user && pathname.startsWith('/lote/')) {
        const lotId = pathname.split('/').pop();
        if (lotId && lotId.length > 20) {
          supabase.from('user_lot_history').insert([{
            user_id: user.id,
            lot_id: lotId
          }]).then();
        }
      }
    }

    track();
  }, [pathname, user]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const button = target.closest('button') || target.closest('a');
      
      if (button) {
        const visitorId = localStorage.getItem('autolandrini_visitor_id');
        const text = button.innerText.trim().substring(0, 50);
        
        if (text) {
          supabase.from('user_activity').insert([{
            user_id: user?.id || null,
            event_type: 'click',
            page_url: pathname,
            metadata: {
              visitor_id: visitorId,
              element: text,
              classes: button.className
            }
          }]).then();
        }
      }
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [pathname, user]);

  return null;
}
