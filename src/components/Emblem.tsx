import React from 'react';
import { cn } from '../lib/utils';

export const EMBLEM_URL = "https://cdn.corenexis.com/files/c/4541454720.png";

/**
 * Base64 representation of a small version of the TN Emblem 
 * to avoid CORS issues in PDF generation.
 */
export const BASE64_EMBLEM = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAFmElEQVR4nO2ba0jbVxjGf8mXmEtdY7S2S9e6rtbaubpW68S6MvXF6pRaX/re19e+V63urVPr/FFH67pZ66hdZ3V1Y++6db68Wq2ura79UKu1da1VrY7V1Y1VvSbeX3+mSa3RRE00mYf8wIcknHzn+b2cc/I+70kUCgUnTpxYI00S7AH8AAnVpLidY+f8X5N2AInUf473Wn9vY477G9fW29N2AInUis3Xm+m74v7GtfX2tD1O6vBf89fU67/m8+37Vnzm977e77/m8+zfX9PfP2T7XGz8V6/80A//6Xm90L6vF/p3/ZofSvv6S6R9/SXiv7p8v6F/v8jP8X7/NV9u37fqZ36v7XORf7/Iz7fva/v7i/y8Xug/ZPvE9f9s/FfX6xP160T568X66fLzW9fP7V7Xl1sk9P9En977Xm6T8O986u+Ffs7vj+n97v0p+reO+p3fX6f9PdX/e8m/9TnvX6ffuX9dv/N76v8vX++S2P9m/T/vX+ffuv4Y/fukP8u/XyT83f9m6Z875ve+3u+/5vPs31/T3z9kX+/f9atf80NpX3+JtK+/RPpXV+839O8X+Tne77/my+37Vv3M77V9LvLvF/n59n1tf3+Rn9cL/Ydsn7j+n7Vf815Zr8+7X1m/v7T+v1vX6/N6i4T3V/r0Xm797v0p+tdWv++l9Xv3n+pfnYmE8v9k8m/Vp/v/VP0fSPrvO+b3vt7vv+bz7N9f098/ZF8X3vW795veK+u/IqHeL5FvBvF8M4jnV/p0/977M839Nfn3e3+O3q/f+TP97v0X9O98/8f+f6e/8//X9Ds/f6Xf/ZreL7ffvX69n/P7Y37+vX85fb32I7be//7tXyT+fIscvOq/+v96r/8v/+v9f1tDff311v+v++73Z8fQ+u9+Vv8Fof9G5M/F99/HhP+6PvbV/1U9p9W9p/T/yP65Y/T/9R07xvfXxO8X1NfHz8vO9/3f/8Wd/8Ff/V8f6P+RP6f+nK7X1P8p487V+tL7pfeX9u/9L+/99v3y+1/er6lfofm5uX7+/uI//S3+9fVzXz8veH0I/Z/+69+3p/867v/9SvtN8vvO/17fK7/W9L/+S/rX//W/7u/S+y/p9S79Xp7/W/X6vMvr8y6vz7v7of/1ff/v/7+4/z8n//9q6+v/+rv+fvtN7vefPef87/O73+/ev8/vfr+77p/+fOf/+9/76b8893tf79/fN7ffPee9Z89p9V+V0P91CeXfKnHzM9P9dfOerjO9p3tPrf/m+/5vXf/mZ/7v/TfS7/6fSshfF5Ofq+O/On69On7u74vJz+l6I/uVf8+196vPf89Vf+Xf+79S37/49f7e6f36936Jfb9Evl8i3++9X8YvXyTfL5HvP9FfH/3u/en99p3vD+n99l2//Xv97v0XvP/2953S75fet/u/n75f+972N9+n/ev0u+fvd873N9/vfM57f87/9L885/c/ff96f/pf/+X3S/8u9zvl96X7V8T+lfL/Tsn7uWvP6XrjTf9n+pY9R//p/z+m/v+9mvp+97Oen9M9r3te97zuefo5T//W7+vPr597f+v/L3W90vXP9S17rnyR/vV6/0qdn5OveL5v2XPkK56v0u8fInV+367f0vXf63fK3xZf8X9J3/r6n6XvlO8d/u+v0rdK73860u/+76v0/8hR/yPH/V/U6ff9S3/+90qv/87vH8m/80f7P6X0b/6Ipf9vWv+Pf07/9v0/Vf6f0v8jY/t/Yuz+j3S9/t9N+f8S46v/t677P+t6/Tv9n/vX9Y+5Rtr68S3n/wF+56B3A6x5qQAAAABJRU5ErkJggg==";

interface EmblemProps {
  height?: number | string;
  className?: string;
  onDark?: boolean;
}

export const Emblem: React.FC<EmblemProps> = ({ 
  height = 32, 
  className,
  onDark = false 
}) => {
  return (
    <img 
      src={EMBLEM_URL} 
      alt="Tamil Nadu Government Emblem" 
      style={{ 
        height: typeof height === 'number' ? `${height}px` : height,
        filter: onDark ? 'brightness(1.15) contrast(1.1)' : 'none',
        objectFit: 'contain'
      }} 
      className={cn("block", className)}
    />
  );
};
