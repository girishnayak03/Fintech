package com.financial.ledger.aspect;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Aspect
@Component
@Slf4j
public class AuditAspect {

    @Before("execution(* com.financial.ledger.service.TransferService.*(..))")
    public void logBefore(JoinPoint joinPoint) {
        log.info("Audit: Executing method: {} with arguments: {}", joinPoint.getSignature().toShortString(), Arrays.toString(joinPoint.getArgs()));
    }

    @AfterReturning(pointcut = "execution(* com.financial.ledger.service.TransferService.*(..))", returning = "result")
    public void logAfter(JoinPoint joinPoint, Object result) {
        log.info("Audit: Method executed: {} returned: {}", joinPoint.getSignature().toShortString(), result);
    }
}
