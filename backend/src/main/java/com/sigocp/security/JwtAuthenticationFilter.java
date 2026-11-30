package com.sigocp.security;
import jakarta.servlet.*;import jakarta.servlet.http.*;import java.io.IOException;
import lombok.RequiredArgsConstructor;import org.springframework.stereotype.Component;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;
@Component @RequiredArgsConstructor public class JwtAuthenticationFilter extends OncePerRequestFilter {
 private final JwtTokenProvider jwtTokenProvider;private final CustomUserDetailsService userDetailsService;
 @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain)throws ServletException,IOException {
  try{
   String h=request.getHeader("Authorization");
   if(h!=null&&h.startsWith("Bearer ")){
    String token=h.substring(7);
    if(jwtTokenProvider.validateToken(token)&&!"refresh".equals(jwtTokenProvider.parseClaims(token).get("type"))){
     try{
      var details=(CustomUserDetails)userDetailsService.loadUserById(jwtTokenProvider.getUserIdFromToken(token));
      if(details.isEnabled()&&details.getTenantId().equals(jwtTokenProvider.getTenantIdFromToken(token))){
       SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(details,null,details.getAuthorities()));
       TenantContext.setUserId(details.getId());TenantContext.setTenantId(details.getTenantId());TenantContext.setRole(details.getRol());
      }
     }catch(org.springframework.security.core.userdetails.UsernameNotFoundException ignored){}
    }
   }
   chain.doFilter(request,response);
  }finally{TenantContext.clear();}
 }
}
