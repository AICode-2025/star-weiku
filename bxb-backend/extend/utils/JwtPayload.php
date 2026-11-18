<?php

namespace utils;

/**
 * JWT 载荷包装：保留原 lcobucci/jwt 3.x 的 getClaim/hasClaim 调用方式
 */
class JwtPayload
{
    private $claims;

    public function __construct($claims)
    {
        $this->claims = $claims;
    }

    public function getClaim($name)
    {
        return property_exists($this->claims, $name) ? $this->claims->$name : null;
    }

    public function hasClaim($name)
    {
        return property_exists($this->claims, $name);
    }

    public function getClaims()
    {
        return (array) $this->claims;
    }
}
