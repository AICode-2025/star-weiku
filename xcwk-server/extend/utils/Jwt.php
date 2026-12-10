<?php

namespace utils;

use Firebase\JWT\JWT as FirebaseJWT;
use Firebase\JWT\Key;

/**
 * JWT 工具（与前端契约一致：claim 含 uid）
 * PHP 8 兼容：由 lcobucci/jwt 3.x 迁移到 firebase/php-jwt 6.x
 */
class Jwt
{
    private static $instance = null;

    private $token;
    private $decodeToken;
    private $iss;
    private $aud;
    private $uid;
    private $secrect;
    private $expTime;
    private $appId;
    private $appCode;
    private $tenantId;

    public static function getInstance()
    {
        if (is_null(self::$instance)) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct()
    {
    }

    public function getToken()
    {
        return (string) $this->token;
    }

    public function setToken($token)
    {
        $this->token = $token;
        return $this;
    }

    public function setUid($uid)
    {
        $this->uid = $uid;
        return $this;
    }

    public function getUid()
    {
        return $this->uid;
    }

    public function setExpTime($expTime)
    {
        $this->expTime = $expTime;
        return $this;
    }

    public function setAppId($appId)
    {
        $this->appId = (int) $appId;
        return $this;
    }

    public function setAppCode($appCode)
    {
        $this->appCode = (string) $appCode;
        return $this;
    }

    public function setTenantId($tenantId)
    {
        $this->tenantId = (int) $tenantId;
        return $this;
    }

    public function setIss($iss)
    {
        $this->iss = $iss;
        return $this;
    }

    public function setAud($aud)
    {
        $this->aud = $aud;
        return $this;
    }

    public function setSecrect($secrect)
    {
        $this->secrect = $secrect;
        return $this;
    }

    public function encode()
    {
        $time = time();
        $payload = [
            'iss' => $this->iss,
            'aud' => $this->aud,
            'iat' => $time,
            'exp' => $time + $this->expTime,
            'uid' => $this->uid,
            'app_id' => $this->appId ?: 1,
            'app_code' => $this->appCode ?: 'kb',
            'tenant_id' => $this->tenantId ?: 1,
        ];

        $this->token = FirebaseJWT::encode($payload, $this->secrect, 'HS256');

        return $this;
    }

    public function decode()
    {
        try {
            $payload = FirebaseJWT::decode((string) $this->token, new Key($this->secrect, 'HS256'));
            $this->decodeToken = new JwtPayload($payload);
            $this->uid = $this->decodeToken->getClaim('uid');
            return $this->decodeToken;
        } catch (\Exception $e) {
            throw new \Exception($e->getMessage());
        }
    }

    public function validate()
    {
        try {
            $decoded = $this->decode();
        } catch (\Exception $e) {
            return false;
        }

        if (!empty($this->iss) && $decoded->getClaim('iss') !== $this->iss) {
            return false;
        }
        if (!empty($this->aud) && $decoded->getClaim('aud') !== $this->aud) {
            return false;
        }

        return true;
    }

    public function verify()
    {
        try {
            $this->decode();
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }
}
