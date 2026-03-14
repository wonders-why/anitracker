import { useQuery } from '@tanstack/react-query';
import { getAnimeStaff } from '@/api/jikan';
import { Skeleton } from '@/components/ui/Skeleton';

interface StaffSectionProps {
  animeId: number;
}

export function StaffSection({ animeId }: StaffSectionProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['animeStaff', animeId],
    queryFn: () => getAnimeStaff(animeId),
    staleTime: 24 * 60 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    );
  }

  if (error || !data?.data) return null;

  // Key roles to look for
  const keyRoles = ['Director', 'Series Composition', 'Original Creator', 'Character Design', 'Music'];
  
  // Filter and deduplicate staff with key roles
  const map = new Map();
  
  data.data.forEach((member) => {
    const roles = member.positions.filter(p => keyRoles.some(kr => p.includes(kr)));
    if (roles.length > 0) {
      if (!map.has(member.person.mal_id)) {
        map.set(member.person.mal_id, {
          person: member.person,
          roles: roles,
        });
      } else {
        const existing = map.get(member.person.mal_id);
        existing.roles = Array.from(new Set([...existing.roles, ...roles]));
      }
    }
  });

  const staff = Array.from(map.values()).slice(0, 6); // Max 6 key staff

  if (staff.length === 0) return null;

  return (
    <div className="glass-heavy rounded-2xl p-6 h-full border border-[var(--color-border)]">
      <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Key Staff
      </h3>
      
      <div className="flex flex-col gap-4">
        {staff.map((member) => (
          <div key={member.person.mal_id} className="flex items-center gap-3">
            <img 
              src={member.person.images.jpg.image_url} 
              alt={member.person.name}
              className="w-10 h-10 rounded-full object-cover shrink-0"
              loading="lazy"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                {member.person.name}
              </span>
              <span className="text-[0.65rem] truncate text-[var(--color-text-secondary)]">
                {member.roles.join(', ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
